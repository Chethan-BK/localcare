/* ==========================================================================
   LocalCare - Animated Hero Background Worker Photo Slider
   Infinite moving marquee rows of 100+ local verified workers & tradespeople
   ========================================================================== */

window.WelcomeSlider = (function () {
  'use strict';

  const WORKERS = [
    // 1-10 Electrical, AC & Electronics
    { title: 'Senior AC Technician', cat: 'Cooling', badge: '★ 4.9 • 1.2k Jobs', img: 'https://images.unsplash.com/photo-1621905251189-08b45d6a269e?auto=format&fit=crop&w=400&q=80' },
    { title: 'Master Electrician', cat: 'Electrical', badge: 'Police Verified', img: 'https://images.unsplash.com/photo-1581092160607-ee22621dd758?auto=format&fit=crop&w=400&q=80' },
    { title: 'Appliance Repair Pro', cat: 'Repair', badge: '★ 4.8 • ₹299', img: 'https://images.unsplash.com/photo-1581092335397-9583fe92d232?auto=format&fit=crop&w=400&q=80' },
    { title: 'CCTV & Biometric Tech', cat: 'Security', badge: 'Certified Pro', img: 'https://images.unsplash.com/photo-1557597774-9d273605dfa9?auto=format&fit=crop&w=400&q=80' },
    { title: 'Solar Rooftop Installer', cat: 'Solar', badge: '★ 5.0 • Super Pro', img: 'https://images.unsplash.com/photo-1509391365360-2e959784a276?auto=format&fit=crop&w=400&q=80' },
    { title: 'Laptop Chip-Level Tech', cat: 'Electronics', badge: 'Same-day Fix', img: 'https://images.unsplash.com/photo-1588508065123-287b28e013da?auto=format&fit=crop&w=400&q=80' },
    { title: 'Inverter & Battery Pro', cat: 'Power', badge: 'Emergency 24/7', img: 'https://images.unsplash.com/photo-1545454675-3531b543be5d?auto=format&fit=crop&w=400&q=80' },
    { title: 'Smart Home Automation', cat: 'IoT', badge: '★ 4.9 • Luxury', img: 'https://images.unsplash.com/photo-1558002038-1055907df827?auto=format&fit=crop&w=400&q=80' },
    { title: 'Washing Machine Specialist', cat: 'Appliance', badge: 'Genuine Spares', img: 'https://images.unsplash.com/photo-1626806787461-102c1bfaaea1?auto=format&fit=crop&w=400&q=80' },
    { title: 'Refrigerator Gas Charger', cat: 'Cooling', badge: '★ 4.8 • Rapid', img: 'https://images.unsplash.com/photo-1584269600464-37b1b58a9fe7?auto=format&fit=crop&w=400&q=80' },

    // 11-20 Plumbing & Water Care
    { title: '24/7 Emergency Plumber', cat: 'Plumbing', badge: '30-min Arrival', img: 'https://images.unsplash.com/photo-1542013936693-884638332954?auto=format&fit=crop&w=400&q=80' },
    { title: 'RO Water Purifier Tech', cat: 'RO Care', badge: '★ 4.9 • TDS Check', img: 'https://images.unsplash.com/photo-1585704032915-c3400ca199e7?auto=format&fit=crop&w=400&q=80' },
    { title: 'Hydro-Jetting Pipe Pro', cat: 'Sanitation', badge: 'Zero Clog Guarantee', img: 'https://images.unsplash.com/photo-1504307651254-35680f356dfd?auto=format&fit=crop&w=400&q=80' },
    { title: 'Luxury Sanitary Fitter', cat: 'Plumbing', badge: '★ 5.0 • Grohe/Kohler', img: 'https://images.unsplash.com/photo-1584622650111-993a426fbf0a?auto=format&fit=crop&w=400&q=80' },
    { title: 'Underground Tank Cleaner', cat: 'Cleaning', badge: 'UV 6-Stage Sterilize', img: 'https://images.unsplash.com/photo-1527515637462-cff94eecc1ac?auto=format&fit=crop&w=400&q=80' },
    { title: 'Geyser & Water Heater Tech', cat: 'Heating', badge: 'Safety Checked', img: 'https://images.unsplash.com/photo-1585338107529-13afc5f02586?auto=format&fit=crop&w=400&q=80' },
    { title: 'Submersible Pump Master', cat: 'Borewell', badge: '★ 4.8 • Heavy Duty', img: 'https://images.unsplash.com/photo-1574359411659-15573a27fd0c?auto=format&fit=crop&w=400&q=80' },
    { title: 'Water Leak Acoustic Auditor', cat: 'Detection', badge: 'Non-Destructive', img: 'https://images.unsplash.com/photo-1581092162384-8987c1d64718?auto=format&fit=crop&w=400&q=80' },
    { title: 'Solar Water Heater Fitter', cat: 'Renewable', badge: '★ 4.9 • Verified', img: 'https://images.unsplash.com/photo-1509391365360-2e959784a276?auto=format&fit=crop&w=400&q=80' },
    { title: 'Commercial Pipeline Welder', cat: 'Industrial', badge: 'Pressure Tested', img: 'https://images.unsplash.com/photo-1504917599217-d4dc5ebe6122?auto=format&fit=crop&w=400&q=80' },

    // 21-30 Carpentry & Woodcraft
    { title: 'Master Teak Carpenter', cat: 'Carpentry', badge: '★ 4.9 • 20y Exp', img: 'https://images.unsplash.com/photo-1538688525198-9b88f6f53126?auto=format&fit=crop&w=400&q=80' },
    { title: 'Modular Kitchen Specialist', cat: 'Interiors', badge: '★ 5.0 • German Hettich', img: 'https://images.unsplash.com/photo-1556911220-e15b29be8c8f?auto=format&fit=crop&w=400&q=80' },
    { title: 'Vintage Furniture Restorer', cat: 'Restoration', badge: 'Hand Polish', img: 'https://images.unsplash.com/photo-1513694203232-719a280e022f?auto=format&fit=crop&w=400&q=80' },
    { title: 'Door Lock & Digital Security', cat: 'Locksmith', badge: 'Yale/Godrej Pro', img: 'https://images.unsplash.com/photo-1558002038-1055907df827?auto=format&fit=crop&w=400&q=80' },
    { title: 'Wooden Flooring Master', cat: 'Flooring', badge: 'Hardwood & Vinyl', img: 'https://images.unsplash.com/photo-1600585154340-be6161a56a0c?auto=format&fit=crop&w=400&q=80' },
    { title: 'Custom Wardrobe Builder', cat: 'Storage', badge: 'Soft-Close Hinges', img: 'https://images.unsplash.com/photo-1595428774223-ef52624120d2?auto=format&fit=crop&w=400&q=80' },
    { title: 'Glass & Mirror Glazier', cat: 'Glasscraft', badge: 'Toughened 12mm', img: 'https://images.unsplash.com/photo-1513519245088-0e12902e5a38?auto=format&fit=crop&w=400&q=80' },
    { title: 'Acoustic Wall Panel Craftsman', cat: 'Studios', badge: 'Sound Dampened', img: 'https://images.unsplash.com/photo-1598488035139-bdbb2231ce04?auto=format&fit=crop&w=400&q=80' },
    { title: 'Balcony Decking Carpenter', cat: 'Outdoor', badge: 'Weather Shield', img: 'https://images.unsplash.com/photo-1512917774080-9991f1c4c750?auto=format&fit=crop&w=400&q=80' },
    { title: 'Staircase Railing Specialist', cat: 'Fabrication', badge: 'Stainless & Wood', img: 'https://images.unsplash.com/photo-1513694203232-719a280e022f?auto=format&fit=crop&w=400&q=80' },

    // 31-40 Painting, Waterproofing & Decor
    { title: 'Airless Spray House Painter', cat: 'Painting', badge: 'Dustless Machine', img: 'https://images.unsplash.com/photo-1589939705384-5185137a7f0f?auto=format&fit=crop&w=400&q=80' },
    { title: 'Royale Texture Wall Artist', cat: 'Decor', badge: '★ 4.9 • Designer', img: 'https://images.unsplash.com/photo-1562259949-e8e7689d7828?auto=format&fit=crop&w=400&q=80' },
    { title: 'Roof Waterproofing Expert', cat: 'Protection', badge: '5-Yr Leak Guarantee', img: 'https://images.unsplash.com/photo-1590381105924-c72589b9ef3f?auto=format&fit=crop&w=400&q=80' },
    { title: 'Exterior Weatherproof Painter', cat: 'Facade', badge: 'Silicon Shield', img: 'https://images.unsplash.com/photo-1574359411659-15573a27fd0c?auto=format&fit=crop&w=400&q=80' },
    { title: 'POP & Gypsum False Ceiling', cat: 'Ceiling', badge: 'LED Cove Profile', img: 'https://images.unsplash.com/photo-1600585154526-990dced4db0d?auto=format&fit=crop&w=400&q=80' },
    { title: 'Italian Marble Mirror Polisher', cat: 'Stonework', badge: 'Diamond Pad Shine', img: 'https://images.unsplash.com/photo-1503387762-592deb58ef4e?auto=format&fit=crop&w=400&q=80' },
    { title: 'Epoxy Grouting Specialist', cat: 'Tiling', badge: 'Stain & Mold Proof', img: 'https://images.unsplash.com/photo-1584622650111-993a426fbf0a?auto=format&fit=crop&w=400&q=80' },
    { title: 'Wall Stencil & Muralist', cat: 'Artistic', badge: 'Handcrafted', img: 'https://images.unsplash.com/photo-1579783900882-c0d3dad7b119?auto=format&fit=crop&w=400&q=80' },
    { title: 'Anti-Termite Wood Treater', cat: 'Protection', badge: 'Drill & Inject IS', img: 'https://images.unsplash.com/photo-1616401784845-180882ba9ba8?auto=format&fit=crop&w=400&q=80' },
    { title: 'Wallpaper Installation Master', cat: 'Interiors', badge: 'Seamless Edge', img: 'https://images.unsplash.com/photo-1618221195710-dd6b41faaea6?auto=format&fit=crop&w=400&q=80' },

    // 41-50 Mechanics & Automotive
    { title: 'Master Car Mechanic', cat: 'Auto', badge: '★ 4.9 • OBD Scan', img: 'https://images.unsplash.com/photo-1486006920555-c77dce18193b?auto=format&fit=crop&w=400&q=80' },
    { title: 'Bike & Scooter Tuner', cat: 'Two Wheeler', badge: 'Doorstep Service', img: 'https://images.unsplash.com/photo-1558981806-ec527fa84c39?auto=format&fit=crop&w=400&q=80' },
    { title: 'Ceramic Coating & Detailer', cat: 'Detailing', badge: '9H Glass Finish', img: 'https://images.unsplash.com/photo-1607860108855-64acf2078ed9?auto=format&fit=crop&w=400&q=80' },
    { title: 'Car AC & Radiator Specialist', cat: 'Cooling', badge: 'R134a Flush', img: 'https://images.unsplash.com/photo-1503376780353-7e6692767b70?auto=format&fit=crop&w=400&q=80' },
    { title: 'Wheel Balancing & Laser Alignment', cat: 'Tires', badge: 'Computerized 3D', img: 'https://images.unsplash.com/photo-1578844251758-2f71da64c96f?auto=format&fit=crop&w=400&q=80' },
    { title: 'EV Battery & Motor Tech', cat: 'Electric', badge: 'BMS Certified', img: 'https://images.unsplash.com/photo-1593941707882-a5bba14938c7?auto=format&fit=crop&w=400&q=80' },
    { title: 'Dent & Bumper Spray Painter', cat: 'Body Shop', badge: 'Paint Booth Baked', img: 'https://images.unsplash.com/photo-1619642751034-765dfdf7c58e?auto=format&fit=crop&w=400&q=80' },
    { title: 'Car Audio & Dashcam Fitter', cat: 'Accessories', badge: 'Zero Wire Cut', img: 'https://images.unsplash.com/photo-1551522435-a13afa10f103?auto=format&fit=crop&w=400&q=80' },
    { title: 'Towing & Roadside Rescue Lead', cat: 'Emergency', badge: 'Hydraulic Flatbed', img: 'https://images.unsplash.com/photo-1563720223185-11003d516935?auto=format&fit=crop&w=400&q=80' },
    { title: 'Heavy Diesel Engine Overhauler', cat: 'Fleet', badge: 'Turbocharged', img: 'https://images.unsplash.com/photo-1580273916550-e323be2ae537?auto=format&fit=crop&w=400&q=80' },

    // 51-60 Healthcare & Doctors
    { title: 'Consultant Cardiologist', cat: 'Heart Care', badge: 'DM Cardio • 18y Exp', img: 'https://images.unsplash.com/photo-1622253692010-333f2da6031d?auto=format&fit=crop&w=400&q=80' },
    { title: 'Chief Pediatrician', cat: 'Child Care', badge: '★ 4.9 • Gentle Touch', img: 'https://images.unsplash.com/photo-1559839734-2b71ea197ec2?auto=format&fit=crop&w=400&q=80' },
    { title: 'Senior Dental Surgeon', cat: 'Dentistry', badge: '★ 5.0 • Painless Root', img: 'https://images.unsplash.com/photo-1629909613654-28e377c37b09?auto=format&fit=crop&w=400&q=80' },
    { title: 'Sports Physiotherapist', cat: 'Rehabilitation', badge: 'Home Visits', img: 'https://images.unsplash.com/photo-1576091160399-112ba8d25d1d?auto=format&fit=crop&w=400&q=80' },
    { title: 'Clinical Pathologist', cat: 'Diagnostics', badge: 'NABL Certified', img: 'https://images.unsplash.com/photo-1582719478250-c89cae4dc85b?auto=format&fit=crop&w=400&q=80' },
    { title: 'Ayurvedic Wellness Vaidya', cat: 'Holistic', badge: 'Panchakarma Lead', img: 'https://images.unsplash.com/photo-1506126613408-eca07ce68773?auto=format&fit=crop&w=400&q=80' },
    { title: 'Clinical Dietitian & Nutritionist', cat: 'Nutrition', badge: 'Personalized Plans', img: 'https://images.unsplash.com/photo-1498837167922-ddd27525d352?auto=format&fit=crop&w=400&q=80' },
    { title: 'Dermatologist & Cosmetologist', cat: 'Skin Clinic', badge: 'MD Skin • US FDA', img: 'https://images.unsplash.com/photo-1576091160550-2173dba999ef?auto=format&fit=crop&w=400&q=80' },
    { title: 'Elderly Home Nurse & Caregiver', cat: 'Home Care', badge: 'BLS Certified 24/7', img: 'https://images.unsplash.com/photo-1576765608535-5f04d1e3f289?auto=format&fit=crop&w=400&q=80' },
    { title: 'Emergency EMT Paramedic', cat: 'First Aid', badge: 'ICU Ambulance', img: 'https://images.unsplash.com/photo-1587745416684-47953f16f02f?auto=format&fit=crop&w=400&q=80' },

    // 61-70 Salon, Beauty & Grooming
    { title: 'Bridal Make-up Artist', cat: 'Bridal', badge: '★ 4.9 • HD Airbrush', img: 'https://images.unsplash.com/photo-1487412720507-e7ab37603c6f?auto=format&fit=crop&w=400&q=80' },
    { title: 'Master Hair Stylist', cat: 'Salon', badge: 'Keratin & Balayage', img: 'https://images.unsplash.com/photo-1560066984-138dadb4c035?auto=format&fit=crop&w=400&q=80' },
    { title: 'Traditional Barber & Shaver', cat: 'Grooming', badge: 'Hot Towel Treatment', img: 'https://images.unsplash.com/photo-1503951914875-452162b0f3f1?auto=format&fit=crop&w=400&q=80' },
    { title: 'Organic Skin Therapy Expert', cat: 'Facial', badge: '★ 5.0 • Natural Glow', img: 'https://images.unsplash.com/photo-1570172619644-dfd03ed5d881?auto=format&fit=crop&w=400&q=80' },
    { title: 'Nail Extension & Gel Artist', cat: 'Nail Studio', badge: 'Ombre & Chrome', img: 'https://images.unsplash.com/photo-1604654894610-df63bc536371?auto=format&fit=crop&w=400&q=80' },
    { title: 'Ayurvedic Head Massage Pro', cat: 'Stress Relief', badge: 'Kesh Kanti Oil', img: 'https://images.unsplash.com/photo-1540555700478-4be289fbecef?auto=format&fit=crop&w=400&q=80' },
    { title: 'Tattoo & Body Piercing Artist', cat: 'Tattoo Art', badge: '100% Autoclaved', img: 'https://images.unsplash.com/photo-1598371839696-5c5bb00bdc28?auto=format&fit=crop&w=400&q=80' },
    { title: 'Lash & Brow Microblading Specialist', cat: 'Beauty', badge: '★ 4.8 • Feather Touch', img: 'https://images.unsplash.com/photo-1583001931096-959e9a1a6223?auto=format&fit=crop&w=400&q=80' },
    { title: 'Manicure & Pedicure Spa Lead', cat: 'Foot Care', badge: 'Paraffin Wax Spa', img: 'https://images.unsplash.com/photo-1519014816548-bf5fe059798b?auto=format&fit=crop&w=400&q=80' },
    { title: 'Pre-Wedding Grooming Stylist', cat: 'Makeover', badge: 'Full Groom Package', img: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=400&q=80' },

    // 71-80 Cleaning, Sanitization & Pest
    { title: 'Deep Home Cleaning Captain', cat: 'Cleaning', badge: 'German Kärcher Team', img: 'https://images.unsplash.com/photo-1581578731548-c64695cc6952?auto=format&fit=crop&w=400&q=80' },
    { title: 'Sofa & Mattress Extraction Pro', cat: 'Fabric', badge: '99% Dustmite Free', img: 'https://images.unsplash.com/photo-1558317374-067fb5f30001?auto=format&fit=crop&w=400&q=80' },
    { title: 'Cockroach & Termite Exterminator', cat: 'Pest Control', badge: 'Herbal & Odorless', img: 'https://images.unsplash.com/photo-1616401784845-180882ba9ba8?auto=format&fit=crop&w=400&q=80' },
    { title: 'Kitchen Chimney & Hob Degreaser', cat: 'Kitchen', badge: '100% Oil Stripped', img: 'https://images.unsplash.com/photo-1556911220-bff31c812dba?auto=format&fit=crop&w=400&q=80' },
    { title: 'Terrace Garden Landscape Architect', cat: 'Gardening', badge: '★ 4.9 • Drip Auto', img: 'https://images.unsplash.com/photo-1585320806297-9794b3e4eeae?auto=format&fit=crop&w=400&q=80' },
    { title: 'Window & Glass Facade Cleaner', cat: 'High Rise', badge: 'Safety Cradle Crew', img: 'https://images.unsplash.com/photo-1527515637462-cff94eecc1ac?auto=format&fit=crop&w=400&q=80' },
    { title: 'Commercial Office Sanitizer', cat: 'Corporate', badge: 'ISO 9001 Protocol', img: 'https://images.unsplash.com/photo-1497366216548-37526070297c?auto=format&fit=crop&w=400&q=80' },
    { title: 'Post-Construction Debris Remover', cat: 'Renovation', badge: 'Deep Scrub Heavy', img: 'https://images.unsplash.com/photo-1503387762-592deb58ef4e?auto=format&fit=crop&w=400&q=80' },
    { title: 'Bio-Hazard & Hospital Sterilizer', cat: 'Medical Clean', badge: 'Cleanroom Certified', img: 'https://images.unsplash.com/photo-1584744982491-665216d95f8b?auto=format&fit=crop&w=400&q=80' },
    { title: 'Bonsai & Lawn Grass Specialist', cat: 'Flora', badge: 'Organic Nutrient', img: 'https://images.unsplash.com/photo-1416879595882-3373a0480b5b?auto=format&fit=crop&w=400&q=80' },

    // 81-90 Food, Chefs & Events
    { title: 'Executive Banquet Head Chef', cat: 'Culinary', badge: '★ 4.9 • 500+ Guests', img: 'https://images.unsplash.com/photo-1577219491135-ce391730fb2c?auto=format&fit=crop&w=400&q=80' },
    { title: 'Artisanal Bakery & Patisserie Master', cat: 'Baking', badge: 'Custom Fondant Cakes', img: 'https://images.unsplash.com/photo-1556217477-d325251ece38?auto=format&fit=crop&w=400&q=80' },
    { title: 'Traditional Tandoor & Biryani Ustad', cat: 'Authentic', badge: 'Slow Dum Clay Oven', img: 'https://images.unsplash.com/photo-1585937421612-70a008356fbe?auto=format&fit=crop&w=400&q=80' },
    { title: 'Sound, Stage & Lighting Engineer', cat: 'Concerts', badge: 'JBL Line Array Pro', img: 'https://images.unsplash.com/photo-1516450360452-9312f5e86fc7?auto=format&fit=crop&w=400&q=80' },
    { title: 'Candid Cinematic Wedding Videographer', cat: 'Cinema', badge: 'Sony FX3 & Drone', img: 'https://images.unsplash.com/photo-1537633552985-df8429e8048b?auto=format&fit=crop&w=400&q=80' },
    { title: 'Traditional Floral Mandap Decorator', cat: 'Weddings', badge: 'Fresh Orchid & Marigold', img: 'https://images.unsplash.com/photo-1519741497674-611481863552?auto=format&fit=crop&w=400&q=80' },
    { title: 'House Party Private Bartender', cat: 'Mixology', badge: 'Signature Mocktails', img: 'https://images.unsplash.com/photo-1551024709-8f23befc6f87?auto=format&fit=crop&w=400&q=80' },
    { title: 'Live South Indian Dosa & Chaat Master', cat: 'Live Stalls', badge: 'Crispy Ghee Podi', img: 'https://images.unsplash.com/photo-1589301760014-d929f3979dbc?auto=format&fit=crop&w=400&q=80' },
    { title: 'DJ & Sound System Controller', cat: 'Music', badge: '★ 4.8 • Club & Sangeet', img: 'https://images.unsplash.com/photo-1516873240891-4bf014598ab4?auto=format&fit=crop&w=400&q=80' },
    { title: 'Corporate Conference Audio/Visual Tech', cat: 'Corporate', badge: 'Zero Lag Streaming', img: 'https://images.unsplash.com/photo-1505373877841-8d25f7d46678?auto=format&fit=crop&w=400&q=80' },

    // 91-105 Fabrication, Logistics, Fitness & Custom Trades
    { title: 'Argon & MIG Structural Welder', cat: 'Metalwork', badge: 'Heavy Steel Railings', img: 'https://images.unsplash.com/photo-1504917599217-d4dc5ebe6122?auto=format&fit=crop&w=400&q=80' },
    { title: 'Interstate Packers & Movers Fleet Lead', cat: 'Movers', badge: 'Bubble Wrap & GPS', img: 'https://images.unsplash.com/photo-1600518464441-9154a4dea21b?auto=format&fit=crop&w=400&q=80' },
    { title: 'Hatha & Ashtanga Yoga Guru', cat: 'Yoga', badge: '★ 5.0 • Personal Trainer', img: 'https://images.unsplash.com/photo-1544367567-0f2fcb009e0b?auto=format&fit=crop&w=400&q=80' },
    { title: 'Pet Groomer & Spa Specialist', cat: 'Pet Care', badge: 'Gentle De-shedding', img: 'https://images.unsplash.com/photo-1516734212186-a967f81ad0d7?auto=format&fit=crop&w=400&q=80' },
    { title: 'Bespoke Suit & Sherwani Tailor', cat: 'Fashion', badge: 'Savile Row Cut', img: 'https://images.unsplash.com/photo-1594938298603-c8148c4dae35?auto=format&fit=crop&w=400&q=80' },
    { title: 'Gym Equipment & Treadmill Tech', cat: 'Fitness', badge: 'Motor Calibration', img: 'https://images.unsplash.com/photo-1534438327276-14e5300c3a48?auto=format&fit=crop&w=400&q=80' },
    { title: 'Courier & Hyperlocal Delivery Pilot', cat: 'Logistics', badge: '⚡ 15-min Express', img: 'https://images.unsplash.com/photo-1619454016518-697bc231e7cb?auto=format&fit=crop&w=400&q=80' },
    { title: 'Swimming Pool Filter & Chemical Pro', cat: 'Aquatics', badge: 'Crystal Clear Balance', img: 'https://images.unsplash.com/photo-1576013551627-0cc20b96c2a7?auto=format&fit=crop&w=400&q=80' },
    { title: 'Musical Instrument Tuner & Luthier', cat: 'Music', badge: 'Acoustic Guitar/Sitar', img: 'https://images.unsplash.com/photo-1511671782779-c97d3d27a1d4?auto=format&fit=crop&w=400&q=80' },
    { title: 'Glass Canopy & Pergola Builder', cat: 'Architecture', badge: 'Tempered Sky Proof', img: 'https://images.unsplash.com/photo-1513694203232-719a280e022f?auto=format&fit=crop&w=400&q=80' },
    { title: 'Home Theater Calibration Engineer', cat: 'AV Tech', badge: 'Dolby Atmos Certified', img: 'https://images.unsplash.com/photo-1593784991095-a205069470b6?auto=format&fit=crop&w=400&q=80' },
    { title: 'Curtains, Blinds & Automation Fitter', cat: 'Furnishing', badge: 'Motorized Somfy', img: 'https://images.unsplash.com/photo-1513694203232-719a280e022f?auto=format&fit=crop&w=400&q=80' },
    { title: 'Fire Extinguisher & Safety Auditor', cat: 'Safety', badge: 'IS 2190 Compliance', img: 'https://images.unsplash.com/photo-1581092160607-ee22621dd758?auto=format&fit=crop&w=400&q=80' },
    { title: 'Solar Inverter Battery Expert', cat: 'Solar Pro', badge: 'LFP Lithium Smart', img: 'https://images.unsplash.com/photo-1509391365360-2e959784a276?auto=format&fit=crop&w=400&q=80' },
    { title: 'Emergency Locksmith & Safe Cracker', cat: 'Security', badge: '24/7 Car & Vault', img: 'https://images.unsplash.com/photo-1558002038-1055907df827?auto=format&fit=crop&w=400&q=80' }
  ];

<<<<<<< Updated upstream
  const RECENT_ACTIVITIES = [
    { user: 'Rajesh K.', action: 'booked', target: 'AC Deep Clean & Gas Refill', city: 'Koramangala, Bengaluru', time: 'Just now' },
    { user: 'Dr. Sneha V.', action: 'confirmed', target: 'Pediatric Tele-Consult', city: 'Indiranagar, Bengaluru', time: '2 mins ago' },
    { user: 'Vikram S.', action: 'booked', target: 'Doorstep Ceramic Car Detail', city: 'HSR Layout, Bengaluru', time: '4 mins ago' },
    { user: 'Ananya R.', action: 'requested', target: '4 Bids for Modular Kitchen', city: 'Whitefield, Bengaluru', time: '1 min ago' },
    { user: 'Priya M.', action: 'booked', target: 'Bridal HD Makeup Artist', city: 'Bandra, Mumbai', time: '3 mins ago' },
    { user: 'Arjun N.', action: 'hired', target: 'Master Electrician for Inverter', city: 'Anna Nagar, Chennai', time: 'Just now' },
    { user: 'Karthik B.', action: 'scheduled', target: '24/7 Leak Plumber Service', city: 'Kothrud, Pune', time: '5 mins ago' },
    { user: 'Meera D.', action: 'booked', target: 'Full Home Deep Sanitization', city: 'Salt Lake, Kolkata', time: '2 mins ago' },
    { user: 'Sanjay P.', action: 'accepted bid from', target: 'Apex Robotics Lab (₹499)', city: 'Jayanagar, Bengaluru', time: 'Just now' }
  ];

  let currentActivityIdx = 0;
  let tickerTimer = null;

  function createCardHtml(worker) {
    return `
      <div class="worker-photo-card" onclick="window.WelcomeSlider.handleCardClick('${worker.cat}', '${worker.title}')" title="Click to explore verified ${worker.title}">
=======
  function createCardHtml(worker) {
    return `
      <div class="worker-photo-card">
>>>>>>> Stashed changes
        <img src="${worker.img}" alt="${worker.title}" loading="lazy" class="worker-img"
             onerror="this.onerror=null; this.src='https://images.unsplash.com/photo-1581092160607-ee22621dd758?auto=format&fit=crop&w=400&q=80';" />
        <div class="worker-card-badge">
          <span class="worker-role-title">${worker.title}</span>
          <span class="worker-badge-pill">${worker.badge}</span>
        </div>
<<<<<<< Updated upstream
        <div class="worker-card-action-overlay">
          <span>⚡ View Verified Pros</span>
        </div>
=======
>>>>>>> Stashed changes
      </div>
    `;
  }

<<<<<<< Updated upstream
  function handleCardClick(category, title) {
    if (window.SoundFX && typeof window.SoundFX.play === 'function') {
      try { window.SoundFX.play('click'); } catch (e) {}
    }

    if (window.LocalCare && typeof window.LocalCare.showToast === 'function') {
      window.LocalCare.showToast(`🔍 Showing verified ${title} & ${category} services near you...`, 'info');
    }

    if (window.UserHistory) {
      window.UserHistory.recordActivity('category', `Explored ${title} (${category})`, { category, title });
    }

    if (window.LocalCare && typeof window.LocalCare.showView === 'function') {
      window.LocalCare.showView('explore');
      const searchInput = document.getElementById('omniboxInput');
      if (searchInput) {
        searchInput.value = title;
        if (window.LocalCare.executeSearch) {
          window.LocalCare.executeSearch(title);
        }
      }
    }
  }

  function startLiveActivityTicker() {
    let toast = document.getElementById('liveActivityPulseToast');
    if (!toast) {
      toast = document.createElement('div');
      toast.id = 'liveActivityPulseToast';
      toast.className = 'live-activity-pulse-toast';
      toast.onclick = () => {
        if (window.LocalCare && typeof window.LocalCare.showView === 'function') {
          window.LocalCare.showView('explore');
        }
      };
      document.body.appendChild(toast);
    }

    function renderNextActivity() {
      const act = RECENT_ACTIVITIES[currentActivityIdx];
      currentActivityIdx = (currentActivityIdx + 1) % RECENT_ACTIVITIES.length;

      toast.style.opacity = '0';
      toast.style.transform = 'translateY(12px) scale(0.96)';

      setTimeout(() => {
        toast.innerHTML = `
          <div class="pulse-indicator-ring">
            <span class="live-green-dot"></span>
          </div>
          <div class="pulse-text-content">
            <strong>${act.user}</strong> ${act.action} <span>${act.target}</span> • <small>${act.city} (${act.time})</small>
          </div>
        `;
        toast.style.opacity = '1';
        toast.style.transform = 'translateY(0) scale(1)';
      }, 350);
    }

    renderNextActivity();
    if (tickerTimer) clearInterval(tickerTimer);
    tickerTimer = setInterval(renderNextActivity, 5500);
  }

=======
>>>>>>> Stashed changes
  function init() {
    const row1 = document.getElementById('sliderRow1');
    const row2 = document.getElementById('sliderRow2');
    const row3 = document.getElementById('sliderRow3');

    if (!row1 || !row2 || !row3) return;

    // Distribute 105 workers across 3 rows (~35 unique workers per row)
    const chunkSize = Math.ceil(WORKERS.length / 3);
    const r1Items = WORKERS.slice(0, chunkSize);
    const r2Items = WORKERS.slice(chunkSize, chunkSize * 2);
    const r3Items = WORKERS.slice(chunkSize * 2);

    // Duplicate each row for seamless 100% -> 0% marquee loop
    const r1Html = r1Items.map(createCardHtml).join('');
    const r2Html = r2Items.map(createCardHtml).join('');
    const r3Html = r3Items.map(createCardHtml).join('');

    row1.innerHTML = r1Html + r1Html;
    row2.innerHTML = r2Html + r2Html;
    row3.innerHTML = r3Html + r3Html;
<<<<<<< Updated upstream

    startLiveActivityTicker();
=======
>>>>>>> Stashed changes
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }

<<<<<<< Updated upstream
  return {
    init,
    handleCardClick,
    workersCount: WORKERS.length
  };
=======
  return { init, workersCount: WORKERS.length };
>>>>>>> Stashed changes
})();
