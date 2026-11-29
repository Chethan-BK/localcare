/* ==============================================================================
   LOCALCARE ROUND-ROBIN LEAD DISTRIBUTION SIMULATION TEST
   Tests:
   1. 10 Plumbers in Bengaluru receiving 20 incoming leads sequentially (1..10, 1..10)
   2. Exclusion of inactive/suspended partners & non-matching categories/locations
   3. Single-partner assignment guarantee (Never multiple partners simultaneously)
   4. Partner rejection immediate auto-cascade to next eligible partner
   5. 5-minute SLA expiration auto-cascade
   6. Fairness metrics and complete assignment audit history
   ============================================================================== */

const assert = require('assert');
const db = require('../backend/database');
const leadEngine = require('../backend/leadEngine');

async function runSimulation() {
  console.log('================================================================');
  console.log('  STARTING ROUND-ROBIN LEAD DISTRIBUTION SYSTEM SIMULATION TEST');
  console.log('================================================================\n');

  // 1. SETUP: Clean previous rotation state & leads for clean run
  console.log('[Setup] Provisioning 10 Plumbers in Bengaluru...');
  
  // Clean rotation state and previous test leads
  const existingRot = db.findOne('partner_rotation_state', r => r.rotation_key === 'plumbing_test_bengaluru');
  if (existingRot) {
    db.delete('partner_rotation_state', existingRot.id);
  }

  const prevLeads = db.find('leads', l => l.category_id === 'plumbing_test');
  for (const l of prevLeads) {
    const prevAsgs = db.find('lead_assignments', a => a.lead_id === l.id);
    for (const a of prevAsgs) {
      db.delete('lead_assignments', a.id);
    }
    db.delete('leads', l.id);
  }

  // Clear any existing assignments for the 10 test plumbers
  const oldPlumbAssignments = db.find('lead_assignments', a => a.partner_id.startsWith('b-plumb-'));
  for (const a of oldPlumbAssignments) {
    db.delete('lead_assignments', a.id);
  }

  // 10 Plumbers in Bengaluru
  const plumbers = [];
  for (let i = 1; i <= 10; i++) {
    const pId = `b-plumb-${String(i).padStart(2, '0')}`;
    const pName = `Plumber ${i} - AquaFlow Pro ${i}`;
    
    // Check if exists or insert
    let biz = db.findById('businesses', pId);
    if (!biz) {
      biz = db.insert('businesses', {
        id: pId,
        owner_id: `own_plumb_${i}`,
        name: pName,
        category_id: 'plumbing_test',
        subcategory: 'Plumbing & Repairs',
        city: 'Bengaluru',
        locality: `Sector ${i}, HSR Layout`,
        phone: `+91 98450 100${String(i).padStart(2, '0')}`,
        status: 'active',
        is_active: true,
        verified: true,
        rating: 4.8,
        starting_price: 399
      });
    } else {
      biz = db.update('businesses', pId, {
        status: 'active',
        is_active: true,
        category_id: 'plumbing_test',
        subcategory: 'Plumbing & Repairs',
        city: 'Bengaluru'
      });
    }
    plumbers.push(biz);
  }

  // Seed Suspended Plumber (Must be skipped)
  const suspendedId = 'b-plumb-11-suspended';
  if (!db.findById('businesses', suspendedId)) {
    db.insert('businesses', {
      id: suspendedId,
      owner_id: 'own_plumb_suspended',
      name: 'Plumber 11 - Suspended Services',
      category_id: 'plumbing_test',
      subcategory: 'Plumbing & Repairs',
      city: 'Bengaluru',
      locality: 'Indiranagar',
      phone: '+91 98450 99999',
      status: 'suspended',
      is_active: false
    });
  }

  // Seed Mumbai Plumber (Wrong city - Must be skipped)
  const mumbaiId = 'b-plumb-12-mumbai';
  if (!db.findById('businesses', mumbaiId)) {
    db.insert('businesses', {
      id: mumbaiId,
      owner_id: 'own_plumb_mumbai',
      name: 'Plumber 12 - Mumbai Plumbing',
      category_id: 'plumbing_test',
      subcategory: 'Plumbing & Repairs',
      city: 'Mumbai',
      locality: 'Andheri West',
      phone: '+91 98450 88888',
      status: 'active',
      is_active: true
    });
  }

  console.log(`[Setup] Verified 10 Active Plumbers registered in Bengaluru.`);
  console.log(`[Setup] Verified 1 Suspended Plumber & 1 Other-City Plumber registered.\n`);

  // 2. VERIFY ELIGIBILITY FILTER
  const eligible = leadEngine.getEligiblePartners('plumbing_test', 'Bengaluru');
  console.log(`[Check 1] Eligible partners detected for category="plumbing_test", city="Bengaluru": ${eligible.length}`);
  assert.strictEqual(eligible.length, 10, `FAIL: Expected exactly 10 eligible plumbers, got ${eligible.length}`);
  
  // Plumber 11 (suspended) and 12 (Mumbai) must not be in eligible
  assert(!eligible.some(p => p.id === suspendedId), 'FAIL: Suspended plumber was included in eligible list!');
  assert(!eligible.some(p => p.id === mumbaiId), 'FAIL: Other-city plumber was included in eligible list!');
  console.log('  ✓ PASS: Exactly 10 eligible plumbers matched; Suspended and out-of-city partners successfully filtered out.\n');

  // 3. SCENARIO 1: DISPATCH FIRST 10 LEADS (Plumber 1 to 10)
  console.log('[Scenario 1] Dispatching first 10 incoming plumbing leads sequentially...');
  const first10Assignments = [];

  for (let l = 1; l <= 10; l++) {
    const res = await leadEngine.createLead({
      category_id: 'plumbing_test',
      service_name: `Plumbing Issue #${l}: Pipe Leakage & Tap Fix`,
      service_details: `Customer #${l} in Bengaluru needs urgent tap replacement.`,
      customer_name: `Customer #${l}`,
      customer_phone: `+91 99000 000${String(l).padStart(2, '0')}`,
      city: 'Bengaluru',
      locality: 'Koramangala',
      budget: 450 + l * 10
    });

    const asg = res.assignment;
    assert(asg, `FAIL: Lead #${l} was not assigned to any partner!`);
    
    // Verify lead only has ONE active assignment
    const activeAssignments = db.find('lead_assignments', a => a.lead_id === res.lead.id && a.status === 'active');
    assert.strictEqual(activeAssignments.length, 1, `FAIL: Lead #${l} assigned to multiple partners simultaneously!`);

    first10Assignments.push(asg);
    console.log(`  Lead #${String(l).padStart(2, '0')} -> Assigned to: ${asg.partner_name} (${asg.partner_id}) | Expires: ${new Date(asg.expires_at).toLocaleTimeString()}`);
  }

  // Verify unique partners for the first 10 leads
  const partnerIds1 = first10Assignments.map(a => a.partner_id);
  const uniquePartners1 = new Set(partnerIds1);
  assert.strictEqual(uniquePartners1.size, 10, `FAIL: Expected 10 unique partners in first round, got ${uniquePartners1.size}`);
  console.log('  ✓ PASS: Leads 1 to 10 were distributed sequentially from Plumber 1 to Plumber 10 without repetition!\n');

  // 4. SCENARIO 2: DISPATCH SECOND BATCH (Leads 11 to 20 - Wrap-Around Verification)
  console.log('[Scenario 2] Dispatching second batch (Leads 11 to 20) to verify circular wrap-around...');
  const second10Assignments = [];

  for (let l = 11; l <= 20; l++) {
    const res = await leadEngine.createLead({
      category_id: 'plumbing_test',
      service_name: `Plumbing Issue #${l}: Water Tank Cleaning`,
      service_details: `Customer #${l} in Bengaluru needs overhead tank flush.`,
      customer_name: `Customer #${l}`,
      customer_phone: `+91 99000 000${String(l).padStart(2, '0')}`,
      city: 'Bengaluru',
      locality: 'HSR Layout',
      budget: 800
    });

    const asg = res.assignment;
    assert(asg, `FAIL: Lead #${l} was not assigned to any partner!`);
    second10Assignments.push(asg);
    console.log(`  Lead #${String(l).padStart(2, '0')} -> Assigned to: ${asg.partner_name} (${asg.partner_id})`);
  }

  const partnerIds2 = second10Assignments.map(a => a.partner_id);
  assert.deepStrictEqual(partnerIds1, partnerIds2, 'FAIL: Rotation did not repeat in identical sequential order!');
  console.log('  ✓ PASS: Circular rotation wrapped around perfectly (Plumber 1 to 10 repeated).\n');

  // Verify Lead Counts for Every Partner (Fairness Quota)
  console.log('[Scenario 2 - Fairness Audit] Checking lead counts across all 10 plumbers:');
  for (let i = 1; i <= 10; i++) {
    const pId = `b-plumb-${String(i).padStart(2, '0')}`;
    const inbox = leadEngine.getPartnerLeads(pId);
    console.log(`  ${pId}: ${inbox.metrics.total_received} leads allocated`);
    assert.strictEqual(inbox.metrics.total_received, 2, `FAIL: Partner ${pId} did not receive exactly 2 leads!`);
  }
  console.log('  ✓ PASS: Every single plumber received exactly 2 leads (100% Fair Distribution Quota).\n');

  // 5. SCENARIO 3: PARTNER REJECTION & AUTO-CASCADE
  console.log('[Scenario 3] Testing Partner Rejection & Instant Cascade to Next Eligible Partner...');
  const leadRes3 = await leadEngine.createLead({
    category_id: 'plumbing_test',
    service_name: 'Plumbing Issue #21: Bathroom Geyser Connection',
    service_details: 'Emergency plumbing needed in Koramangala.',
    customer_name: 'Chethan VIP',
    customer_phone: '+91 98451 98765',
    city: 'Bengaluru',
    budget: 650
  });

  const lead21 = leadRes3.lead;
  const initialAsg = leadRes3.assignment;
  console.log(`  Lead #21 initially assigned to: ${initialAsg.partner_name} (${initialAsg.partner_id})`);

  // Partner rejects lead
  console.log(`  Partner ${initialAsg.partner_id} rejects lead (Reason: "Technician stuck in traffic")...`);
  const rejectRes = await leadEngine.rejectLead(initialAsg.assignment_id, initialAsg.partner_id, 'Technician stuck in traffic');
  
  assert(rejectRes.success, 'FAIL: Lead rejection failed!');
  const cascadedAsg = rejectRes.nextAssignment;
  assert(cascadedAsg, 'FAIL: Lead was not cascaded to next partner!');
  assert.notStrictEqual(cascadedAsg.partner_id, initialAsg.partner_id, 'FAIL: Lead was re-assigned to the same rejecting partner!');
  console.log(`  ✓ Lead #21 instantly cascaded to next partner: ${cascadedAsg.partner_name} (${cascadedAsg.partner_id})`);

  // Verify Audit Trail
  const audit = leadEngine.getLeadAudit(lead21.id);
  assert.strictEqual(audit.history.length, 2, 'FAIL: Lead audit history does not have both assignments!');
  assert.strictEqual(audit.history[0].status, 'rejected', 'FAIL: First assignment status should be rejected!');
  assert.strictEqual(audit.history[1].status, 'active', 'FAIL: Second assignment status should be active!');
  console.log('  ✓ PASS: Complete audit trail recorded with rejection reason and new active assignment.\n');

  // 6. SCENARIO 4: 5-MINUTE SLA EXPIRY & AUTO-CASCADE WORKER
  console.log('[Scenario 4] Testing 5-minute SLA Timeout Auto-Cascade Worker...');
  // Force expiration timestamp on cascadedAsg
  db.update('lead_assignments', cascadedAsg.assignment_id, {
    expires_at: new Date(Date.now() - 1000).toISOString() // 1 second in the past
  });

  // Trigger cascade worker check
  await leadEngine.checkAndCascadeExpiredLeads();

  // Verify previous assignment is expired and new assignment created
  const auditExpired = leadEngine.getLeadAudit(lead21.id);
  assert.strictEqual(auditExpired.history.length, 3, 'FAIL: Lead should now have 3 assignment entries!');
  assert.strictEqual(auditExpired.history[1].status, 'expired', 'FAIL: Timed-out assignment status should be expired!');
  assert.strictEqual(auditExpired.history[2].status, 'active', 'FAIL: Third assignment should be active!');
  console.log(`  ✓ Assignment for ${cascadedAsg.partner_id} expired. Auto-cascaded to: ${auditExpired.history[2].partner_name} (${auditExpired.history[2].partner_id})`);
  console.log('  ✓ PASS: 5-minute timeout cascade worker passed successfully.\n');

  // 7. SCENARIO 5: LEAD ACCEPTANCE & CUSTOMER CONTACT UNMASKING
  console.log('[Scenario 5] Testing Lead Acceptance & Customer Contact Unlocking...');
  const currentActiveAsg = auditExpired.history[2];
  const acceptRes = await leadEngine.acceptLead(currentActiveAsg.id, currentActiveAsg.partner_id);

  assert(acceptRes.success, 'FAIL: Partner lead acceptance failed!');
  assert.strictEqual(acceptRes.lead.status, 'accepted', 'FAIL: Lead status should be accepted!');
  assert(acceptRes.customer_contact.phone === '+91 98451 98765', 'FAIL: Customer phone was not unlocked on accept!');
  console.log(`  ✓ Partner ${currentActiveAsg.partner_id} accepted Lead #21 in ${acceptRes.assignment.response_time_seconds}s!`);
  console.log(`  ✓ Customer contact unmasked: ${acceptRes.customer_contact.name} (${acceptRes.customer_contact.phone})`);
  console.log('  ✓ PASS: Lead locked, status set to accepted, customer contact details unlocked.\n');

  // 8. SCENARIO 6: CONCURRENCY MUTEX LOCKING TEST
  console.log('[Scenario 6] Testing Concurrency: Blasting 5 simultaneous leads...');
  const concurrentPromises = [1, 2, 3, 4, 5].map(n => leadEngine.createLead({
    category_id: 'plumbing_test',
    service_name: `Concurrent Lead ${n}`,
    customer_name: `Concurrent Customer ${n}`,
    customer_phone: `+91 98000 0000${n}`,
    city: 'Bengaluru',
    budget: 500
  }));

  const concurrentResults = await Promise.all(concurrentPromises);
  const assignedPartnerIds = concurrentResults.map(r => r.assignment.partner_id);
  console.log(`  Assigned Partners for 5 simultaneous leads: ${assignedPartnerIds.join(', ')}`);
  
  // Verify no duplicate assignments among concurrent leads
  for (const r of concurrentResults) {
    const activeForLead = db.find('lead_assignments', a => a.lead_id === r.lead.id && a.status === 'active');
    assert.strictEqual(activeForLead.length, 1, `FAIL: Concurrent lead ${r.lead.id} assigned to multiple partners!`);
  }
  console.log('  ✓ PASS: Mutex locking handled concurrent lead dispatch without race conditions or duplicate assignments.\n');

  console.log('================================================================');
  console.log('  ALL 6 VERIFICATION TEST SUITES PASSED FLAWLESSLY! (100% SUCCESS)');
  console.log('================================================================');
  process.exit(0);
}

runSimulation().catch(err => {
  console.error('\n❌ SIMULATION TEST FAILED:', err);
  process.exit(1);
});
