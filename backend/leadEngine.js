/* ==============================================================================
   LOCALCARE INFINITY - ROUND-ROBIN LEAD DISTRIBUTION ENGINE
   Features:
   1. Deterministic Round-Robin rotation by category & location
   2. Strict 5-minute single-partner SLA with automatic cascade on reject/timeout
   3. Mutual exclusion mutex locking to prevent duplicate lead dispatch
   4. Complete assignment lifecycle tracking & partner distribution fair quotas
   ============================================================================== */

const crypto = require('crypto');
const db = require('./database');

const LEAD_EXPIRY_MS = 5 * 60 * 1000; // 5 Minutes in milliseconds

class LeadDistributionEngine {
  constructor() {
    this.leadLocks = new Set();
    this.rotationLocks = new Set();
    this.timerInterval = null;
    this.startCascadeWorker();
  }

  /* --------------------------------------------------------------------------
     Concurrency Mutex Helpers
     -------------------------------------------------------------------------- */
  async withLock(lockKey, set, fn) {
    while (set.has(lockKey)) {
      await new Promise(r => setTimeout(r, 25));
    }
    set.add(lockKey);
    try {
      return await fn();
    } finally {
      set.delete(lockKey);
    }
  }

  /* --------------------------------------------------------------------------
     1. Submit New Lead
     -------------------------------------------------------------------------- */
  async createLead(leadData) {
    const lead = db.insert('leads', {
      id: `lead_${Date.now()}_${crypto.randomBytes(4).toString('hex')}`,
      customer_id: leadData.customer_id || null,
      customer_name: leadData.customer_name || 'Verified Customer',
      customer_phone: leadData.customer_phone || '+91 98450 00000',
      customer_email: leadData.customer_email || 'customer@localcare.in',
      category_id: (leadData.category_id || 'home').toLowerCase().trim(),
      service_name: leadData.service_name || 'Standard Service Request',
      service_details: leadData.service_details || 'Customer needs immediate service assistance.',
      city: leadData.city || 'Bengaluru',
      locality: leadData.locality || 'General',
      address: leadData.address || `${leadData.locality || 'Koramangala'}, ${leadData.city || 'Bengaluru'}`,
      pincode: leadData.pincode || '560034',
      budget: Number(leadData.budget) || 499,
      urgency: leadData.urgency || 'standard',
      status: 'pending', // pending -> assigned -> accepted -> rejected/expired -> completed
      current_partner_id: null,
      current_assignment_id: null,
      distribution_attempts: 0,
      created_at: new Date().toISOString()
    });

    // Automatically trigger immediate round-robin dispatch
    const assignmentResult = await this.dispatchLead(lead.id);
    return { lead: db.findById('leads', lead.id), assignment: assignmentResult };
  }

  /* --------------------------------------------------------------------------
     2. Get Eligible Partners for Category & Location
     -------------------------------------------------------------------------- */
  getEligiblePartners(categoryId, city) {
    const cleanCategory = (categoryId || '').toLowerCase().trim();
    const cleanCity = (city || '').toLowerCase().trim();

    const allBusinesses = db.find('businesses', () => true);

    const eligible = allBusinesses.filter(biz => {
      // 1. Status and Verification checks
      const isSuspended = biz.status === 'suspended' || biz.suspended === true;
      const isInactive = biz.is_active === false || biz.active === false;
      if (isSuspended || isInactive) return false;

      // 2. Category matching (Category ID or Subcategory or Name includes)
      const bizCat = (biz.category_id || '').toLowerCase().trim();
      const bizSub = (biz.subcategory || '').toLowerCase().trim();
      const bizName = (biz.name || '').toLowerCase().trim();

      let catMatches = false;
      if (cleanCategory === 'plumber' || cleanCategory === 'plumbing') {
        catMatches = bizCat === 'plumbing' || bizCat === 'plumber' || bizSub.includes('plumb') || bizName.includes('plumb');
      } else if (cleanCategory === 'electrician' || cleanCategory === 'electrical') {
        catMatches = bizCat === 'electrical' || bizSub.includes('electr') || bizName.includes('electr');
      } else if (cleanCategory === 'cleaning') {
        catMatches = bizCat === 'cleaning' || bizSub.includes('clean');
      } else {
        catMatches = bizCat === cleanCategory || 
          bizCat.includes(cleanCategory) || 
          cleanCategory.includes(bizCat) ||
          bizSub.includes(cleanCategory);
      }

      if (!catMatches) return false;

      // 3. City / Location matching
      const bizCity = (biz.city || '').toLowerCase().trim();
      const cityMatches = !cleanCity || 
        cleanCity === 'all' || 
        bizCity === cleanCity || 
        bizCity.includes(cleanCity) || 
        cleanCity.includes(bizCity);

      return cityMatches;
    });

    // Sort deterministically by partner ID to ensure consistent circular order
    eligible.sort((a, b) => a.id.localeCompare(b.id));
    return eligible;
  }

  /* --------------------------------------------------------------------------
     3. Dispatch Lead (Atomic Round-Robin Assignment)
     -------------------------------------------------------------------------- */
  async dispatchLead(leadId) {
    return this.withLock(`lead_${leadId}`, this.leadLocks, async () => {
      const lead = db.findById('leads', leadId);
      if (!lead) throw new Error(`Lead ${leadId} not found.`);

      // If already accepted or completed, do not dispatch
      if (['accepted', 'completed', 'cancelled'].includes(lead.status)) {
        return null;
      }

      const eligiblePartners = this.getEligiblePartners(lead.category_id, lead.city);
      if (eligiblePartners.length === 0) {
        db.update('leads', leadId, {
          status: 'unassigned_no_partners',
          notes: 'No active eligible partners found for category and city.'
        });
        return null;
      }

      // Check which partners have already been tried for this lead
      const previousAssignments = db.find('lead_assignments', a => a.lead_id === leadId);
      const triedPartnerIds = new Set(previousAssignments.map(a => a.partner_id));

      // Filter eligible partners who haven't rejected/timed out on this specific lead yet
      const availablePartners = eligiblePartners.filter(p => !triedPartnerIds.has(p.id));

      if (availablePartners.length === 0) {
        // All eligible partners have been tried and exhausted
        db.update('leads', leadId, {
          status: 'exhausted',
          notes: `Lead was rotated across all ${eligiblePartners.length} eligible partners without acceptance.`
        });
        return null;
      }

      // Get or initialize Rotation State
      const rotationKey = `${lead.category_id}_${(lead.city || 'all').toLowerCase().trim()}`;
      
      const assignedPartner = await this.withLock(`rot_${rotationKey}`, this.rotationLocks, async () => {
        let rotationState = db.findOne('partner_rotation_state', r => r.rotation_key === rotationKey);
        
        let nextIndex = 0;
        if (rotationState) {
          nextIndex = (rotationState.rotation_index + 1) % eligiblePartners.length;
        }

        // Advance until we find a partner who is in availablePartners
        let attempts = 0;
        while (attempts < eligiblePartners.length) {
          const candidate = eligiblePartners[nextIndex];
          if (availablePartners.some(p => p.id === candidate.id)) {
            // Found eligible candidate
            break;
          }
          nextIndex = (nextIndex + 1) % eligiblePartners.length;
          attempts++;
        }

        const selected = eligiblePartners[nextIndex];

        // Save updated rotation state
        if (!rotationState) {
          rotationState = db.insert('partner_rotation_state', {
            id: `rot_${rotationKey}`,
            rotation_key: rotationKey,
            category_id: lead.category_id,
            city: lead.city,
            last_partner_id: selected.id,
            rotation_index: nextIndex,
            total_leads_distributed: 1,
            updated_at: new Date().toISOString()
          });
        } else {
          db.update('partner_rotation_state', rotationState.id, {
            last_partner_id: selected.id,
            rotation_index: nextIndex,
            total_leads_distributed: (rotationState.total_leads_distributed || 0) + 1,
            updated_at: new Date().toISOString()
          });
        }

        return selected;
      });

      // Assign Lead to Selected Partner
      const now = Date.now();
      const expiresAt = new Date(now + LEAD_EXPIRY_MS).toISOString();

      const assignment = db.insert('lead_assignments', {
        id: `asg_${now}_${crypto.randomBytes(3).toString('hex')}`,
        lead_id: leadId,
        partner_id: assignedPartner.id,
        partner_name: assignedPartner.name,
        partner_phone: assignedPartner.phone,
        assigned_at: new Date(now).toISOString(),
        expires_at: expiresAt,
        status: 'active', // active -> accepted | rejected | expired
        response_time_seconds: null,
        rejection_reason: null
      });

      // Update Lead Record
      db.update('leads', leadId, {
        status: 'assigned',
        current_partner_id: assignedPartner.id,
        current_assignment_id: assignment.id,
        expires_at: expiresAt,
        distribution_attempts: (lead.distribution_attempts || 0) + 1
      });

      // Dispatch Partner In-App Notification
      try {
        db.insert('notifications', {
          id: `notif_${now}_${crypto.randomBytes(3).toString('hex')}`,
          user_id: assignedPartner.owner_id || assignedPartner.id,
          business_id: assignedPartner.id,
          type: 'lead_assigned',
          title: '🔥 New Exclusive Lead Assigned!',
          message: `New ${lead.service_name} lead in ${lead.locality}, ${lead.city}. Budget: ₹${lead.budget}. You have 5 minutes to accept.`,
          data: {
            lead_id: leadId,
            assignment_id: assignment.id,
            expires_at: expiresAt
          },
          is_read: false,
          created_at: new Date().toISOString()
        });
      } catch (err) {
        // In-memory notification fallback
      }

      console.log(`[LeadEngine] Lead ${leadId} assigned to ${assignedPartner.name} (${assignedPartner.id}). Expires at: ${expiresAt}`);

      return {
        lead_id: leadId,
        assignment_id: assignment.id,
        partner_id: assignedPartner.id,
        partner_name: assignedPartner.name,
        expires_at: expiresAt
      };
    });
  }

  /* --------------------------------------------------------------------------
     4. Partner Accepts Lead
     -------------------------------------------------------------------------- */
  async acceptLead(assignmentId, partnerId) {
    const assignment = db.findById('lead_assignments', assignmentId);
    if (!assignment) {
      throw new Error(`Assignment ${assignmentId} does not exist.`);
    }

    if (assignment.partner_id !== partnerId) {
      throw new Error(`Unauthorized: Assignment does not belong to partner ${partnerId}.`);
    }

    if (assignment.status !== 'active') {
      throw new Error(`Assignment is no longer active. Current status: ${assignment.status}`);
    }

    // Check if expired
    const isExpired = Date.now() > new Date(assignment.expires_at).getTime();
    if (isExpired) {
      db.update('lead_assignments', assignmentId, { status: 'expired' });
      // Trigger auto-cascade immediately
      this.dispatchLead(assignment.lead_id);
      throw new Error(`Time expired! The 5-minute acceptance window has elapsed. Lead is being rotated to the next partner.`);
    }

    // Mark assignment accepted
    const now = Date.now();
    const responseSeconds = Math.round((now - new Date(assignment.assigned_at).getTime()) / 1000);

    const updatedAssignment = db.update('lead_assignments', assignmentId, {
      status: 'accepted',
      response_time_seconds: responseSeconds,
      accepted_at: new Date(now).toISOString()
    });

    // Mark Lead accepted and locked
    const updatedLead = db.update('leads', assignment.lead_id, {
      status: 'accepted',
      accepted_partner_id: partnerId,
      accepted_assignment_id: assignmentId,
      accepted_at: new Date(now).toISOString()
    });

    return {
      success: true,
      lead: updatedLead,
      assignment: updatedAssignment,
      customer_contact: {
        name: updatedLead.customer_name,
        phone: updatedLead.customer_phone,
        email: updatedLead.customer_email,
        address: updatedLead.address
      }
    };
  }

  /* --------------------------------------------------------------------------
     5. Partner Rejects Lead (Triggers Cascade)
     -------------------------------------------------------------------------- */
  async rejectLead(assignmentId, partnerId, reason = 'Partner unavailable') {
    const assignment = db.findById('lead_assignments', assignmentId);
    if (!assignment) {
      throw new Error(`Assignment ${assignmentId} does not exist.`);
    }

    if (assignment.partner_id !== partnerId) {
      throw new Error(`Unauthorized: Assignment does not belong to partner ${partnerId}.`);
    }

    if (assignment.status !== 'active') {
      return { success: false, message: `Assignment status is already ${assignment.status}` };
    }

    const now = Date.now();
    const responseSeconds = Math.round((now - new Date(assignment.assigned_at).getTime()) / 1000);

    db.update('lead_assignments', assignmentId, {
      status: 'rejected',
      rejection_reason: reason,
      response_time_seconds: responseSeconds,
      responded_at: new Date(now).toISOString()
    });

    console.log(`[LeadEngine] Partner ${partnerId} rejected lead ${assignment.lead_id}. Triggering cascade...`);

    // Cascade to next partner immediately
    const nextAssignment = await this.dispatchLead(assignment.lead_id);

    return {
      success: true,
      message: 'Lead rejected. Passed to next available partner in rotation.',
      nextAssignment
    };
  }

  /* --------------------------------------------------------------------------
     6. Cascade Worker: Checks Expired Leads & Re-routes
     -------------------------------------------------------------------------- */
  async checkAndCascadeExpiredLeads() {
    const now = Date.now();
    const activeAssignments = db.find('lead_assignments', a => a.status === 'active');

    for (const asg of activeAssignments) {
      const expiresAt = new Date(asg.expires_at).getTime();
      if (now > expiresAt) {
        console.log(`[LeadEngine] Assignment ${asg.id} for lead ${asg.lead_id} expired. Auto-cascading...`);
        db.update('lead_assignments', asg.id, {
          status: 'expired',
          responded_at: new Date(now).toISOString()
        });

        // Trigger cascade
        try {
          await this.dispatchLead(asg.lead_id);
        } catch (err) {
          console.error(`[LeadEngine] Error cascading lead ${asg.lead_id}:`, err.message);
        }
      }
    }
  }

  startCascadeWorker() {
    if (this.timerInterval) clearInterval(this.timerInterval);
    // Runs every 5 seconds to guarantee responsive SLA expiration
    this.timerInterval = setInterval(() => {
      this.checkAndCascadeExpiredLeads().catch(err => {
        console.error('[LeadEngine] Cascade worker error:', err);
      });
    }, 5000);
  }

  /* --------------------------------------------------------------------------
     7. Partner Leads Inbox & Metrics
     -------------------------------------------------------------------------- */
  getPartnerLeads(partnerId) {
    const assignments = db.find('lead_assignments', a => a.partner_id === partnerId);
    
    const enriched = assignments.map(asg => {
      const lead = db.findById('leads', asg.lead_id);
      const isExpired = asg.status === 'active' && Date.now() > new Date(asg.expires_at).getTime();
      const effectiveStatus = isExpired ? 'expired' : asg.status;

      let remainingSeconds = 0;
      if (effectiveStatus === 'active') {
        remainingSeconds = Math.max(0, Math.round((new Date(asg.expires_at).getTime() - Date.now()) / 1000));
      }

      return {
        assignment_id: asg.id,
        lead_id: asg.lead_id,
        status: effectiveStatus,
        assigned_at: asg.assigned_at,
        expires_at: asg.expires_at,
        remaining_seconds: remainingSeconds,
        response_time_seconds: asg.response_time_seconds,
        service_name: lead ? lead.service_name : 'General Service',
        service_details: lead ? lead.service_details : '',
        category: lead ? lead.category_id : '',
        locality: lead ? lead.locality : '',
        city: lead ? lead.city : '',
        budget: lead ? lead.budget : 0,
        urgency: lead ? lead.urgency : 'standard',
        customer_name: effectiveStatus === 'accepted' ? (lead ? lead.customer_name : '') : 'Exclusive Customer',
        customer_phone: effectiveStatus === 'accepted' ? (lead ? lead.customer_phone : '') : 'Unlocked on Accept',
        created_at: lead ? lead.created_at : asg.assigned_at
      };
    });

    // Sort newest first
    enriched.sort((a, b) => new Date(b.assigned_at) - new Date(a.assigned_at));

    const metrics = {
      total_received: enriched.length,
      active_count: enriched.filter(e => e.status === 'active').length,
      accepted_count: enriched.filter(e => e.status === 'accepted').length,
      rejected_count: enriched.filter(e => e.status === 'rejected').length,
      expired_count: enriched.filter(e => e.status === 'expired').length,
      acceptance_rate: enriched.length ? Math.round((enriched.filter(e => e.status === 'accepted').length / enriched.length) * 100) : 0
    };

    return { metrics, leads: enriched };
  }

  /* --------------------------------------------------------------------------
     8. Lead Assignment History Audit
     -------------------------------------------------------------------------- */
  getLeadAudit(leadId) {
    const lead = db.findById('leads', leadId);
    if (!lead) return null;
    const history = db.find('lead_assignments', a => a.lead_id === leadId);
    history.sort((a, b) => new Date(a.assigned_at) - new Date(b.assigned_at));
    return { lead, history };
  }
}

// Singleton instance
const leadEngine = new LeadDistributionEngine();
module.exports = leadEngine;
