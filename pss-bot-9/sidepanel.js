// ═══════════════════════════════════════════════════
//  Tiny Isaac v7 — Full AeroCRS Knowledge Base
//  100% local, zero API calls
// ═══════════════════════════════════════════════════

let state = { flow: null, step: 0, data: {} };
// Tracks the last KB topic mentioned so follow-up questions like
// "what is it?", "explain more", "why?" work correctly
let lastContext = { kbKey: null, flowField: null, flowName: null };

// ══════════════════════════════════════════════════
//  KNOWLEDGE BASE
// ══════════════════════════════════════════════════
const KB = {

'booking interval': `**What is the Website Minimum Booking Interval?**

It's the number of hours before a flight's departure during which customers can still book online. Once that window closes, the flight disappears from the website — but agents can still book it manually in the back-office.

**Example:** If set to **2 hours**, and a flight departs at 14:00, customers can book online until 12:00. After that, no more online bookings.

**Where to set it:**
Operations administrations → Destinations → open the destination → field: **"Website Min Booking Interval (hrs)"**

**Why it matters:** It gives operations time to close check-in, prepare manifests, and handle last-minute changes before departure without new bookings coming in.

Typical values: 2 to 4 hours. Setting 0 means no restriction — customers can book right up to departure.`,

'no results': `**Why is your flight not showing in AVL search?**

The system must have ALL 5 of these correctly configured:

1. **Destination** — created with correct IATA code and timezone set
2. **Service Load** — aircraft configured with seat capacity (Service Qty > 0)
3. **Class** — Active, "Show on Web" AND/OR "Show to Direct Customers" checked, "Show to Agents" if agent booking
4. **Fare** — created for this exact route + class. Start Date and Sell End date must COVER today's date. Sell End date is a common mistake — if it's in the past, the fare won't show.
5. **Flight Series** — Active checkbox ON, date range covers the flight date, class assigned with seats > 0

**Other reasons flights don't appear:**
- The specific flight is marked as **Closed** — uncheck it
- **"Use Only OW Fares"** checked on the class but only RT fares created — check fare types match
- User has **class restrictions** set in Administration → Users
- Agent has a **fare scheme** that doesn't include your fare, or "See Generic Schemes" not enabled in agency settings
- **Duplicate destination codes** — fare points to one record, search uses another
- **Min Booking Interval** has passed — the departure is too soon for online booking

**Quick checklist:** Go to Flight Series 2 → open the flight → check Active is ON and class is assigned. Then Marketing → Fares → find the fare → check Sell End date is in the future. Then Marketing → Classes → check visibility checkboxes.`,

'fare types': `**The 3 Fare Types in AeroCRS:**

**1. OW Fare (One Way)**
The simplest type. Shows on every one-way search for that route. Price is always what you entered in OW price fields. Use this for standard one-way pricing.
- Fill: OW-ADL, OW-CHD, OW-INF, OW-TAX1-4

**2. OW/RT Combination**
Shows for BOTH one-way AND roundtrip searches. Fill OW price in row 1, roundtrip per-leg price in row 2 (enter HALF the total RT price — the system multiplies by 2 automatically).
- IMPORTANT: Does NOT appear on the opposite route automatically — you need a separate fare for the return direction
- Example: Fare TLV→PEK combination will show TLV→PEK OW, and also on TLV→PEK RT search. But if someone searches PEK→TLV, they won't see it — you need a PEK→TLV fare too.

**3. RT Fare (Round Trip only)**
Only shows when the customer searches with BOTH departure AND return dates filled in. You must:
- Create this fare for BOTH directions (e.g. TLV→PEK and PEK→TLV)
- The class MUST have "Use only OW fares" checked
- Only fill the OW price fields (row 1) — the system handles RT display

**Key rule:** OW and RT fare types only work correctly when the class has "Use only OW fares" checked. The OW/RT combination type works without that checkbox.`,

'pnr': `**PNR (Passenger Name Record)** — the booking entity in AeroCRS

One PNR can hold:
- Multiple passengers
- Multiple flight services
- Multiple receipts and invoices
- Seat assignments, ancillaries, remarks, attachments

A PNR is linked to either ONE direct customer OR one agency — not both.

**PNR Statuses:**
- **OK** — ticketed and confirmed
- **HN (Holding Need)** — payment required before ticketing or changes
- **PN (Pending)** — less strict than HN, can still make amendments before finalizing
- **XX** — cancelled

**To open a PNR:** Type the PNR number directly in the search bar and press Search.

**What you can do inside a PNR:** view/edit flights, add passengers, process payments, assign seats, add ancillaries, add remarks (internal/email/manifest), upload files to Archive, view full action Log, send email confirmation, split into new PNR, cancel and refund.`,

'classes': `**Classes sub-module** (Marketing → Classes or Operations administrations → Classes)

Classes are used in flight series and fares. They control booking rules, visibility, pricing policies, and service levels.

**All class fields explained:**

**Identity:**
- **Class Code** — letter code shown in AVL (e.g. Y, YOV, ECO). 1-3 characters
- **Class H1 code / GDS code** — single character code for GDS/external systems
- **Class Name** — descriptive name (e.g. Economy, Business)
- **Cabin Class** — select appropriate cabin (Economy, Business, First)
- **Class Group** — group for reporting/organization
- **Priority** — order in AVL results. Higher number = shown first

**Visibility:**
- **Show on Web** — customers on website can book this class
- **Show to Direct Customers** — direct customers in CRS can book
- **Show to Agents** — agents can book this class
- **Show on GO7 Network** — visible to GO7 Network OTAs
- **Block MMB changes** — prevents customers from cancelling/amending via IBE (website)

**Fare Settings:**
- **Use only OW fares** — forces system to use one-way fares only; required for RT fare type to work
- **Show zero fares** — allows selling at zero fare under this class

**Cancellation Policy** — applies only to TICKETED PNRs:
- Up to 4 cancellation periods (hours before departure)
- Each period: Fee type (Fixed/Percentage) + Value + Include TAX checkbox
- Leave all zeros for no cancellation fee

**Amendment Policy** — for changes to ticketed PNRs:
- Up to 4 amendment periods (hours before departure)
- Fee type + Value per period

**Re-routing Amendment Policy** — fee for changing routes

**Name Change:**
- Allow free name change for agents
- Name change fee + fee type
- Name change hour limit (grace period after ticketing)

**Timing:**
- **TTL (hr)** — Ticketing Time Limit in hours. After this, booking expires if not ticketed
- **Groups TTL (hr)** — TTL for group bookings
- **PTL (min)** — Payment Time Limit in minutes (0 = company default)
- **PTL in TTL (min)** — Payment time limit within TTL
- **Ticket validity (hr)** — hours after ticketing during which changes are still allowed

**Other:**
- **Void Policy** — allow voiding ticket X minutes after ticketing
- **Block Voucher** — prevents voucher payments for bookings with this class
- **VAT** — percentage added to cancellation/amendment fees`,

'service load': `**Service Load (S/L)** — the aircraft configuration assigned to flights

Found in: Operations administrations → Service Loads

**What it defines:**
- **Service Qty** — maximum number of passengers (adults + children)
- **Max Children** — maximum children in this configuration
- **Max Infants** — maximum infants
- **Seat Map** — visual seat map layout (contact GO7 support to load)
- **IATA Identifier** — IATA aircraft code
- **ICAO Identifier** — ICAO aircraft code
- **Service Load Name** — what you call this configuration (e.g. "Air 320 - 180 seats")

**How it works:** When you create a flight series, you select a Service Load in the S/L field. The total seats you assign to classes on that flight cannot exceed the Service Qty.

**Important:** If you need to change the Service Load on a flight that already has a seat map enabled, there's a specific process — see "Changing Service Loads with a seat map enabled" in the knowledge base.`,

'dashboard': `**Dashboard** — the business intelligence screen in AeroCRS

Access: Click the **Dashboard** icon at the top of the system. Permission required — if you can't see it, ask your administrator.

**What the Dashboard shows:**

**Filters:**
- Filter by date range
- Filter by source: All (agents + direct), Direct clients only, Agents only, Specific agent

**Agency credit bar:** Shows each agency's proximity to their booking/credit limit. Red = close to limit, Green = safe zone.

**Graphs:**
- Graph 1: Sales made in the selected period (hover each day for details)
- Graph 2: Passengers flown in the selected period

**Pie charts:** Sales analysis broken down by category (hover for details)

**Summary numbers (for selected period + source):**
- **Sales** — total sales created
- **Funds** — total received payments
- **Invoices** — total invoices issued
- **Vouchers** — total vouchers created
- **Passengers** — number of passengers flown
- **Bookings** — number of PNRs created`,

'check-in': `**How to do check-in in AeroCRS**

Note: Check-in is an additional feature — may not be available in all packages.

**Step 1 — Open check-in for the flight first:**
Go to Operations → Flight screen → select the flight → click "Open for Check-in"

**Step 2 — Go to check-in:**
Check-in module → Check-in sub-module → select the flight from the list

**Step 3 — Check-in screen sections:**

**Filter bar (top):**
- Search by PNR
- Filter by destination/route
- Filter by check-in status
- Complete DCS button (connects to Departure Control System if available)
- Close FLT — closes flight from further changes
- Print template dropdown (manifest, boarding pass)

**Passenger list fields:**
- **PNR** — click to open the booking
- **INF** — checkbox if passenger is carrying an infant
- **FF** — frequent flyer number
- **ID/PP#** — passport or ID number (optional)
- **Nationality** — passenger nationality (optional)
- **Seat** — assign seat from seat map
- **B/Pass Ident.** — boarding pass color tag
- **BG/Tag#** — baggage tag number
- **NOP** — number of baggage pieces
- **KG** — baggage weight in kilograms
- **Status** — check-in status dropdown (Checked-in, No-show, etc.)

**Color indicators in PNR after check-in:**
- **Green/highlighted** — checked in / boarded
- **Red** — no-show
- **Yellow** — check-in open but status not yet selected

**To complete:** Click "Complete DCS" checkbox at the top.`,

'split cannot': `**Cannot split a booking? Here's why:**

If you see an error when clicking the Split icon, the issue is usually permissions.

**Check these 3 permissions in Administration → Users → your user:**
1. **"Allow split PNR"** — if not checked, split is disabled for this user. This is the most common reason.
2. **"Cancel Past Tickets"** — needed if splitting a PNR whose service date has already passed
3. **"Split services"** — needed if you can open the split window but can't split services

**Ask your system administrator** to enable the relevant permissions.

Other reasons split might fail:
- The booking is not ticketed (split only works on ticketed PNRs)
- The PNR has no passengers to split
- The flight has already departed`,

'ttl ptl': `**TTL (Ticketing Time Limit) and PTL (Payment Time Limit)**

These are set at the CLASS level in Marketing → Classes.

**TTL (hr) — Ticketing Time Limit:**
- The number of hours from booking creation within which the PNR must be ticketed
- If not ticketed within this time, the booking is automatically cancelled/expired
- Set at class level. 0 = no limit (company default applies)
- **Groups TTL (hr)** — separate TTL for group bookings

**PTL (min) — Payment Time Limit:**
- The number of minutes from booking creation within which payment must be received
- **PTL (min)** — general payment time limit
- **PTL in TTL (min)** — payment time limit specifically within the TTL period
- Set 0 to use the company default

**Ticket validity (hr):**
- After a ticket is issued, the number of hours during which changes/amendments are still allowed
- After this period expires, the booking is locked for changes

**Where to view TTL bookings:** CRM → TTL View shows all bookings approaching their ticketing deadline.`,

'amendment': `**Amendment** — changing a booking after ticketing

An amendment can include: changing passenger names, changing flight dates, re-routing.

**Amendment fees are set in the CLASS** (Marketing → Classes):
- Up to 4 amendment periods based on hours before departure
- Each period has a fee type (Fixed/Percentage) and value
- **Re-routing Amendment Policy** — separate fee for changing routes (not just dates)
- **Name change fee** — specific fee for name changes
- **Name change hour limit** — grace period (hours after ticketing) where name changes are free

**How to amend a booking:**
1. Open the PNR in CRM → Reservations
2. Make the required changes (change flight, change name, etc.)
3. The system will calculate any amendment fee based on the class policy
4. Process payment for the amendment fee if applicable
5. Re-ticket the booking`,

'payment': `**Payment options in AeroCRS**

The Payment button only becomes active (turns PURPLE) after customer and passenger details have been entered.

**All payment methods:**
- **Credit Card (3G/CC)** — online credit card via integrated provider. Implementation needed with your CC supplier.
- **Cash** — customer pays cash at counter
- **Bank Transfer** — enter confirmation code after receiving the wire transfer
- **Cheque** — enter cheque number and details
- **DebitCard** — requires approval number (e.g. mPesa mobile money)
- **Deposit** — deduct from pre-loaded agency or customer balance in the system
- **Pay@checkin** — customer pays when arriving at check-in counter
- **PayPal** — PayPal payment
- **Voucher** — agency pays with a voucher

**Tip:** You can block voucher payments for specific classes using the "Block Voucher" checkbox in class settings.`,

'refund': `**How to issue a refund**

**Pre-condition:** The booking must have received payments. Refund button only appears if payments exist.

**Steps:**
1. Open the PNR
2. (If still ticketed) Click **Cancel Ticket** → click X next to each flight service
3. Click the **Refund** button
4. Refund popup opens — select the refund method (Cash, Bank Transfer, Cheque, etc.)
5. **IMPORTANT: Check the currency is correct** — refund must be in the original payment currency
6. Enter the refund amount
7. Click **Save**

After saving: the refund shows as a **minus amount** in the PNR's pricing segment. The PNR status updates automatically.

**Partial refunds:** You can enter any amount — the system will show the remaining balance.

**Tip:** Click the Log icon after processing to see the complete timestamped record of the cancellation and refund.`,

'void': `**Void Policy** — cancelling a ticket immediately after issuance

The Void Policy is set at the CLASS level in Marketing → Classes.

**How it works:**
- After ticketing, there's a grace period (in minutes) during which you can VOID the ticket
- Voiding is different from cancelling — it's like "undoing" the ticketing within the allowed window
- After the void period expires, you must use Cancel + Refund instead

**To void a ticket:**
1. Open the PNR
2. If within the void period, a Void option will be available
3. Click Void to reverse the ticketing

This is useful for correcting errors made during ticketing without going through a full cancellation/refund process.`,

'agents': `**Agents in AeroCRS** (Agents module)

**Agency Types:**
- **On Invoice Agency** — books flights, receives invoices, pays on agreed terms
- **Reserve Agency** — pre-loads a deposit balance; bookings deducted from deposit
- **Cash Basis Agency** — pays per booking at time of booking

**Agent Fare Schemes:**
- You can create special fare schemes for specific agencies
- An agency with a fare scheme only sees fares assigned to that scheme
- If no scheme is assigned AND "See Generic Schemes" is NOT enabled → agent sees no fares
- Set in Agents → Agent Fare Schemes

**Agency credit/booking limit:**
- Set a credit or booking limit for each agency
- Dashboard shows a bar indicating how close the agency is to their limit
- When limit is reached, agency cannot make new bookings until balance is cleared

**Agent users (CRS Agents):**
- Agent users can have class restrictions — only see specific classes
- Set in Agents → CRS Agents`,

'reports': `**Reports in AeroCRS** (Reports module)

**To generate a report:**
Reports → select report type → set parameters → click Generate

**To customize a report:**
Reports → Customize a Report → adjust columns and filters → save

**To schedule a report:**
Reports → Scheduling a Report → set frequency and recipients → save
Reports can also be scheduled to an SFTP server.

**Common report types in the Reports database:**
- Sales reports
- Passenger manifest
- Revenue reports
- Booking reports
- Refund reports

**If a report is not working:** Go to the FAQ article "Report is not working" — usually a filter or date range issue.`,

'mmb': `**MMB (Manage My Booking)**

MMB is the self-service portal on your website where passengers can:
- View their booking
- Cancel or amend their flight (if allowed by class settings)
- Select seats
- Add ancillaries
- Check in online

**To block MMB changes for a class:** In Marketing → Classes → check **"Block MMB changes"** — this prevents customers from cancelling/amending bookings of that class via the website.

**Hold booking:** Passengers can hold a booking without payment for a set period (configured in IBE settings).`,

'ancillary': `**Ancillaries** — optional paid services added to bookings

**Common ancillaries:**
- Extra baggage
- Seat selection
- Meals
- Priority boarding
- Sports equipment
- Musical instruments
- Travel insurance

**To add an ancillary to a booking:**
1. Open the booking
2. Click **Ancillaries** button
3. Select the service from the list
4. Set quantity if applicable
5. Click **Save**

For roundtrip bookings: add ancillaries **separately for each flight leg**.

**To configure ancillaries:** Marketing → Ancillaries → set up services with prices, weight limits, etc.

**Mass upload/update:** Marketing → Mass Ancillary Upload/Update — for bulk changes to ancillary pricing.`,

'search commands': `**AeroCRS Search Bar — all commands**

Type any of these in the search bar at the top and click Search:

- **?** — shows the complete list of all available commands
- **AVL** — opens the availability/booking search popup
- Type a **PNR number** directly — opens that booking instantly
- Type an **invoice number** — opens that invoice
- Type a **flight number + date** — shows that specific flight

**Why use the search bar?** It's the fastest way to navigate — much faster than clicking through menus. Staff who know the commands can access anything in 2 seconds.`,

'baggage': `**Baggage allowance in AeroCRS — 3 levels (each overrides the one above):**

**Level 1 — Destination default:**
Operations administrations → Destinations → Default Baggage (kg)
- Applies to all flights from/to that destination
- 0 = no default, must be set at class or fare level

**Level 2 — Fare level:**
Marketing → Fares → Baggage field
- Overrides destination default for this specific fare
- 0 = ignore (use destination default)

**Level 3 — Class/Branding level:**
The branding family linked to the class defines included baggage
- Configured in the branding setup

**Rule:** The more specific setting wins. Fare overrides destination. Branding overrides fare.`,

'branding': `**Branding / Fare Branding** — defines included services for a class or fare

Branding families group services that are automatically included when a passenger books a specific class.

**What branding controls:**
- Hand baggage allowance (included or paid)
- Checked baggage (included kg or 0kg)
- Seat selection (free, paid, or not allowed)
- Meals (included or not)
- Priority boarding
- Lounge access
- Other ancillaries

**Where to set it:**
- Marketing → Classes → Branding dropdown → select existing brand
- Marketing → Fares → Brand field → apply brand to specific fare

**Why it matters:** This is what passengers see on the booking page under "What's included." It sets expectations and drives upselling (e.g. Light vs Comfort vs Business).`,

'groups': `**Group Bookings in AeroCRS**

Group bookings work similarly to regular bookings but with special handling:

**Groups TTL:** Classes have a separate TTL (Ticketing Time Limit) for group bookings — often longer than individual bookings to allow time for name collection.

**Creating a group booking:**
1. Search via AVL as normal
2. Enter the number of passengers
3. Complete the booking process
4. Names can be added later before the Groups TTL expires

**Name collection:** For groups, passenger names are often added after the initial booking. The Groups TTL gives you the window to do this.`,

'go7 network': `**GO7 Network** — connecting airlines on the AeroCRS platform

The GO7 Network allows different airlines using AeroCRS to sell each other's flights as an OTA (Online Travel Agency) network.

**Setup:**
Operations administrations → Destinations → ensure all destinations have a "GDS/LDS destination" mapped — this is needed for other airlines to recognize your airports.

**GO7 Network setup:** Distribution → GO7 Network setup

**GO7 Network connections:** Distribution → GO7 Network Connections — manage which airlines you're connected to

**Transactions:** Distribution → GO7 Network Transactions — view bookings made through the network

**Refunds:** Distribution → GO7 Network Refund — handle refunds for network bookings`,

'pnl adl': `**PNL/ADL — Passenger Name List / Additions and Deletions**

These are standard airline messaging formats for sharing passenger data.

**PNL** = Passenger Name List — sent before departure with the full list of booked passengers
**ADL** = Additions and Deletions — changes/updates to the passenger list

**Setup:** Administration → PNL/ADL setup

Used for: sharing passenger data with ground handlers, airports, government systems, and codeshare partners.`,

'navigation': `**Navigating AeroCRS:**

**Left sidebar modules** (click to expand):
- **CRM** — Reservations, TTL view, Customers, Passengers, Refund Requests, Pre Services, VIP, Denied Passengers
- **Operations** — AVL, Flight series 2, Flight Information
- **Marketing** — Fares, Classes, Ancillaries, Packages
- **Operations administrations** — Destinations, Service Loads, Aircraft, Seat maps
- **Check-in** — Check-in screen, Open flights for check-in
- **Agents** — Agencies, CRS Agents, Fare Schemes
- **Administrations** — Users, General settings, Automated procedures
- **Reports** — Generate, Schedule, Database
- **Accounting** — Invoices, Receipts, Deposits, Exchange rates

**Search bar shortcuts:**
- **?** = all commands
- **AVL** = booking search
- PNR number = open booking directly
- Invoice number = open invoice

**Favorites:** Heart icon ♥ on any screen to save it. Up to 10 favorites per user — shown in the top nav bar.

**Sorting:** Click any column header to sort (blue arrow = sort direction)

**Pages:** 13 records per page. Navigate with 1, 2, 3, Next at bottom right.`,

'via flight': `**Via Flight (1 Stop)** — how to create

A Via flight goes from A → B → C, with one stop at B.

**To create:**
Operations → Flight series 2 → Add new → set Flight Type to **Via**

**Fields for Via:**
- **From** — origin (A)
- **Via** — the stop (B)  
- **To** — destination (C)
- **STD** — departure time from origin
- **STA via** — arrival at the via point
- **STD via** — departure from via point
- **STA** — arrival at final destination

**Classes on Via flights:** You can add classes for different legs:
- From-To (A→C full journey)
- From-Via (A→B first leg only)
- Via-To (B→C second leg only)

**Overlapping flights:** If another flight serves the same segment (e.g. A direct flight A→C also exists), you can link them as overlapping in the flight settings.`,

'multileg': `**Multileg Flights** — multiple stops

A Multileg flight has 3 or more destinations (e.g. A → B → C → D).

**To create:**
Operations → Flight series 2 → Add new → set Flight Type to **Multileg**

**How it works:** Each leg is configured separately with its own departure/arrival times. Passengers can be booked on any combination of legs.

**Restricting legs:** You can restrict specific legs from being booked independently — see "How to restrict a leg in Multileg flight" in the knowledge base.

**Use case:** Ideal for island-hopping routes or multi-city tour circuits where the same aircraft serves multiple stops on one rotation.`,

'log': `**The PNR Log — complete audit trail**

**To access:** Open any PNR → click the **Log icon** in the toolbar

**What it records (timestamped with user name):**
- Who opened/viewed the booking and when
- All modifications (what changed, who changed it)
- Payment additions
- Ticket issuance
- Cancellations
- Refund processing
- Email confirmations sent
- Any automatic system actions

**Why it's essential:**
- Resolving disputes with passengers ("Did we really book that?")
- Staff accountability and auditing
- Investigating errors ("Who cancelled this?")
- Compliance and record-keeping

The log cannot be deleted or edited — it's a permanent, tamper-proof record.`,

'email print': `**Sending email confirmation or printing from a PNR**

**Email confirmation:**
1. Open the PNR
2. Click the **envelope (email) icon** in the toolbar
3. Select the **template** — e.g. Booking Confirmation, Ticket, Itinerary, Cancellation
4. Select the **language**
5. Check **"Attach Invoice"** if you want the invoice PDF included
6. Click **Send** — goes to passenger's email address on file

**Print to PDF:**
1. Open the PNR
2. Click the **printer icon**
3. Select the template
4. A PDF is generated for printing or saving

**Templates** are configured in Administrations → Ref Templates sub-module. You can have different templates for different languages and purposes.`,

'remark': `**Remarks in a PNR**

**To add a remark:**
1. Open the PNR → find the **Remarks** section
2. Type your text
3. Set visibility:
   - **Email checkbox** — included in the passenger's confirmation email
   - **Manifest checkbox** — shown on the flight manifest for ground staff
   - Both unchecked = internal staff notes only
4. Click **Save**

**Archive (file attachments):**
- Open PNR → **Archive** section → Upload
- Upload any file: passport copy, visa, permit, medical certificate, ID scan
- Files stored against the PNR, visible to all staff with access

**Use cases for remarks:**
- "VIP passenger — handle with care"
- "Wheelchair required — pre-arranged with ground handler"
- "Extra documentation required for visa"
- "Customer requested window seat"`,

'packages': `**Packages** — bundling flights with hotels/transfers/other services

**Package Types:** Marketing → Packages → Package Types sub-module
**Packages:** Marketing → Packages → Packages

Packages allow you to sell flights bundled with accommodation, transfers, or other services as a single product with one price.

**Use cases:**
- Flight + hotel deals
- Flight + transfer packages
- Holiday packages

Configure package types first, then create individual packages linked to those types.`,

'frequent passengers': `**Frequent Passengers Program**

**Setup:**
- Frequent Passengers → Members (passenger enrollment)
- Frequent Passengers → Levels (Bronze, Silver, Gold, etc.)
- Frequent Passengers → Earning Rules (how miles/points are earned)
- Frequent Passengers → Spending Rules (how points can be redeemed)

**In check-in:** Enter the passenger's frequent flyer number in the **FF field** during check-in.

**SMS templates:** Can be configured specifically for frequent passenger communications.`,

};

// ══════════════════════════════════════════════════
//  GUIDED FLOWS
// ══════════════════════════════════════════════════
const FLOWS = {
  destination: {
    trigger: t => t.includes('destination') && (t.includes('creat')||t.includes('add')||t.includes('new')||t.includes('how')),
    q: [
      { k:'name',    ask:()=>`Which city or airport do you want to create?<br><span style="font-size:11.5px;color:#8b949e">e.g. <b>Paris</b>, <b>Tel Aviv</b>, <b>Beijing</b></span>` },
      { k:'baggage', ask:d=>`<b>${cap(d.name)}</b> → code <code>${codeFor(d.name)}</code>, timezone: <code>${tzFor(d.name)||'select locally'}</code><br><br>Default baggage allowance in kg?<br><span style="font-size:11.5px;color:#8b949e">Enter for default: <b>20 kg</b> &nbsp;|&nbsp; Enter <b>0</b> if controlled at fare/class level</span>` },
      { k:'interval', ask:()=>`Minimum online booking interval in hours?<br><span style="font-size:11.5px;color:#8b949e">How close to departure can customers still book online.<br>Enter for default: <b>2 hours</b> &nbsp;|&nbsp; Enter <b>0</b> for no restriction</span>` },
    ],
    reply: d => {
      const name=cap(d.name), code=codeFor(name), tz=tzFor(name);
      const bag=d.baggage||'20', intv=d.interval||'2';
      return S(`Create destination <b>${name}</b> (<code>${code}</code>)`,[
        {t:'Open Destinations', d:`Left menu → <code>Operations administrations</code> → <code>Destinations</code>`},
        {t:'Click the green "+" icon', d:`Press the green <code>+</code> button at the top to open a new destination form`},
        {t:`Enter code: ${code}`, d:`In the <code>Code</code> field type <code>${code}</code>. This IATA code is used across all flights, fares and services — cannot be changed later`},
        {t:`Enter name: ${name}`, d:`In the <code>Name</code> field type <code>${name}</code>`},
        {t:'Select timezone', d: tz?`Choose <code>${tz}</code> from the Timezone dropdown. AeroCRS uses this to auto-calculate flight durations — if wrong, all durations will be incorrect`:`Select the correct local timezone for ${name}. Critical for accurate flight duration calculation`},
        {t:`Baggage: ${bag} kg`, d:`Enter <code>${bag}</code> in <code>Default Baggage (kg)</code>${bag==='0'?'. Baggage will be controlled at class or fare level':'. Can be overridden at fare or class level'}`},
        {t:`Booking interval: ${intv} hrs`, d:`Enter <code>${intv}</code> in <code>Website Min Booking Interval (hrs)</code>. Customers cannot book online within ${intv} hour${intv==='1'?'':'s'} of departure`},
        {t:'Click Save', d:`<code>${code}</code> is now available for flight series and fares`},
      ], `Next: you'll need a Service Load, a Class, a Fare, and a Flight Series before ${code} appears in AVL search`);
    }
  },
  class: {
    trigger: t => /\bclass(es)?\b/.test(t) && (t.includes('creat')||t.includes('add')||t.includes('new')||t.includes('how')) && !t.includes('world'),
    q: [
      {k:'code',       ask:()=>`What class code?<br><span style="font-size:11.5px;color:#8b949e">e.g. <b>YOV</b>, <b>ECO</b>, <b>BUS</b>, <b>Y</b></span>`},
      {k:'cancelFee',  ask:d=>`Class <b>${d.code.toUpperCase()}</b> — cancellation fee amount?<br><span style="font-size:11.5px;color:#8b949e">e.g. <b>10</b> (enter 0 for no cancellation fee)</span>`},
      {k:'cancelType', ask:d=>`Is ${d.cancelFee} a <b>percentage (%)</b> or <b>fixed USD</b>?<br><span style="font-size:11.5px;color:#8b949e">Type <b>%</b> or <b>fixed</b></span>`},
      {k:'amendFee',   ask:()=>`Amendment fee (fixed USD per PNR)?<br><span style="font-size:11.5px;color:#8b949e">Enter for default: <b>10 USD</b> &nbsp;|&nbsp; Enter 0 for no amendment fee</span>`},
      {k:'brand',      ask:()=>`Branding family?<br><span style="font-size:11.5px;color:#8b949e">Defines included services (baggage, seat selection…). e.g. <b>Light</b>, <b>Comfort</b>, <b>Business</b></span>`},
    ],
    reply: d => {
      const code=(d.code||'').toUpperCase();
      const ct=(d.cancelType||'').includes('%')?'Percentage':'Fixed';
      const cf=d.cancelFee||'10', af=d.amendFee||'10', br=d.brand||'Light';
      return S(`Create class <b>${code}</b>`,[
        {t:'Open Classes', d:`Left menu → <code>Marketing</code> → <code>Classes</code> (or <code>Operations administrations</code> → <code>Classes</code>)`},
        {t:'Click "New"', d:`Press <code>New</code> to open the class form`},
        {t:`Enter class code: ${code}`, d:`Type <code>${code}</code> in the <code>Class Code</code> field`},
        {t:'Set visibility', d:`Check <code>Show on Web</code> (for online bookings) and <code>Show to Direct Customers</code> and/or <code>Show to Agents</code>`},
        {t:'Cancellation policy', d:cf==='0'?`Leave all cancellation fields as 0 — no cancellation fee for this class`:`Period 1: Type <code>${ct}</code> · Value: <code>${cf}${ct==='Percentage'?'%':' USD'}</code>. This applies only to ticketed PNRs`},
        {t:'Amendment policy', d:af==='0'?`Leave amendment fee as 0 — no amendment fee`:`Amendment fee: <code>${af} USD</code> fixed per PNR. Enter in the Amendment Fee field`},
        {t:`Branding: ${br}`, d:`In the <code>Branding</code> dropdown choose <code>${br}</code> — this defines included services shown to passengers`},
        {t:'Fare mode', d:`Check <code>Use only OW fares</code> to manage outbound/return leg prices independently (required if you'll use RT fare type)`},
        {t:'Click Save', d:`Class <code>${code}</code> is ready. Assign it to flight series and create fares for it`},
      ], `Next: create a fare for this class route`);
    }
  },
  fare: {
    trigger: t => t.includes('fare') && (t.includes('creat')||t.includes('add')||t.includes('new')||t.includes('how')),
    q: [
      {k:'from',   ask:()=>`Origin airport code?<br><span style="font-size:11.5px;color:#8b949e">e.g. <b>TLV</b></span>`},
      {k:'to',     ask:()=>`Destination airport code?<br><span style="font-size:11.5px;color:#8b949e">e.g. <b>PEK</b></span>`},
      {k:'cls',    ask:()=>`Class code?<br><span style="font-size:11.5px;color:#8b949e">e.g. <b>YOV</b></span>`},
      {k:'adult',  ask:()=>`Adult base price (excluding taxes)?<br><span style="font-size:11.5px;color:#8b949e">Enter for default: <b>100</b></span>`},
      {k:'child',  ask:d=>`Child (CHD) price?<br><span style="font-size:11.5px;color:#8b949e">Enter for default: <b>${Math.round(parseFloat(d.adult||100)*0.5)}</b></span>`},
      {k:'infant', ask:d=>`Infant (INF) price?<br><span style="font-size:11.5px;color:#8b949e">Enter for default: <b>${Math.round(parseFloat(d.adult||100)*0.1)}</b></span>`},
      {k:'tax1',   ask:()=>`OW-TAX1 amount?<br><span style="font-size:11.5px;color:#8b949e">Enter for default: <b>10</b></span>`},
      {k:'tax2',   ask:d=>`OW-TAX2 amount?<br><span style="font-size:11.5px;color:#8b949e">Running total: ${parseFloat(d.tax1||10)} + this. Enter for default: <b>40</b></span>`},
    ],
    reply: d => {
      const fr=d.from.toUpperCase(), to=d.to.toUpperCase(), cls=(d.cls||'YOV').toUpperCase();
      const adt=d.adult||'100', chd=d.child||String(Math.round(parseFloat(adt)*0.5)), inf=d.infant||String(Math.round(parseFloat(adt)*0.1));
      const t1=d.tax1||'10', t2=d.tax2||'40';
      const tt=parseFloat(t1)+parseFloat(t2), tot=parseFloat(adt)+tt;
      return S(`Create fare <b>${fr} → ${to}</b> (class ${cls})`,[
        {t:'Open Fares', d:`Left menu → <code>Marketing</code> → <code>Fares</code>`},
        {t:'Click "Add new"', d:`Press <code>Add new</code>`},
        {t:`Route: ${fr} → ${to}`, d:`Set <code>From</code> = <code>${fr}</code> and <code>To</code> = <code>${to}</code>`},
        {t:'Set dates', d:`<code>Start Date</code> = today. <code>End Date</code> = last flight date this fare applies to. <code>Sell Start</code> = today. <code>Sell End</code> = last day customers can purchase. ⚠️ Sell End must be in the future or the fare won't show`},
        {t:`Class: ${cls}`, d:`Choose <code>${cls}</code> from the Class dropdown — mandatory`},
        {t:'Passenger prices', d:`<code>OW-ADL</code>: <code>${adt}</code> · <code>OW-CHD</code>: <code>${chd}</code> · <code>OW-INF</code>: <code>${inf}</code>`},
        {t:`Taxes (total: ${tt})`, d:`<code>OW-TAX1</code>: <code>${t1}</code> · <code>OW-TAX2</code>: <code>${t2}</code> · Total taxes = <code>${tt}</code> · Adult grand total = <code>${tot}</code>. System has 4 tax fields (OW-TAX1 to OW-TAX4)`},
        {t:'Fare type', d:`Set <code>Fare Type</code> to <code>OW fare</code> for one-way only, <code>OW/RT combination</code> to also appear on roundtrip searches`},
        {t:'Save', d:`Click <code>Save</code>. Fare is now live for ${fr}→${to}`},
        {t:`Return fare: ${to} → ${fr}`, d:`Click <code>Save as New</code> → swap From=<code>${to}</code> To=<code>${fr}</code> → Save. This creates the return leg fare`},
      ], `Remember: Sell End date must always be in the future, otherwise the fare won't appear in AVL`);
    }
  },
  flight: {
    trigger: t => (t.includes('flight')||t.includes('fly series')||t.includes('flight series')) && (t.includes('creat')||t.includes('add')||t.includes('new')||t.includes('how')),
    q: [
      {k:'num',   ask:()=>`Flight number?<br><span style="font-size:11.5px;color:#8b949e">IATA format: 2-letter code + 3–4 digits, e.g. <b>DS945</b></span>`},
      {k:'from',  ask:()=>`Origin airport code?`},
      {k:'to',    ask:()=>`Destination airport code?`},
      {k:'dep',   ask:()=>`Departure time (local, HH:MM)?<br><span style="font-size:11.5px;color:#8b949e">e.g. <b>08:00</b></span>`},
      {k:'arr',   ask:()=>`Arrival time (local, HH:MM)?`},
      {k:'start', ask:()=>`Series start date?<br><span style="font-size:11.5px;color:#8b949e">e.g. <b>2026-07-01</b></span>`},
      {k:'end',   ask:()=>`Series end date?<br><span style="font-size:11.5px;color:#8b949e">Max 1 year from start (366 flights recommended). e.g. <b>2026-12-31</b></span>`},
      {k:'days',  ask:()=>`Operating days?<br><span style="font-size:11.5px;color:#8b949e">e.g. <b>daily</b>, <b>Mon-Fri</b>, <b>Mon Wed Fri</b></span>`},
      {k:'cls',   ask:()=>`Class code to add?<br><span style="font-size:11.5px;color:#8b949e">e.g. <b>YOV</b></span>`},
      {k:'seats', ask:d=>`Seats for class <code>${(d.cls||'').toUpperCase()}</code>?<br><span style="font-size:11.5px;color:#8b949e">Cannot exceed the Service Load's total capacity</span>`},
    ],
    reply: d => {
      const num=(d.num||'').toUpperCase(), fr=(d.from||'').toUpperCase(), to=(d.to||'').toUpperCase(), cls=(d.cls||'YOV').toUpperCase();
      return S(`Create flight series <b>${num}</b> (${fr} → ${to})`,[
        {t:'Open Flight Series', d:`Left menu → <code>Operations</code> → <code>Flight series 2</code>`},
        {t:'Click "Add new"', d:`Press <code>Add new</code>`},
        {t:'Active & visibility', d:`✓ <code>Active</code> checkbox. ✓ <code>Show on web</code>. ✓ <code>Show to agents</code> (as needed)`},
        {t:`Flight number: ${num}`, d:`In <code>FLT#</code> field type <code>${num}</code>`},
        {t:'Select Service Load', d:`In <code>S/L</code> choose your aircraft (e.g. <code>Air 320</code>). Defines total seat capacity`},
        {t:`Route: ${fr} → ${to}`, d:`<code>Flight Type</code> = <code>From-To</code> · <code>From</code> = <code>${fr}</code> · <code>To</code> = <code>${to}</code>`},
        {t:`Times: STD ${d.dep||'?'} / STA ${d.arr||'?'}`, d:`<code>STD</code> (departure) = <code>${d.dep||'?'}</code> · <code>STA</code> (arrival) = <code>${d.arr||'?'}</code>. Both in local time, HH:MM format`},
        {t:`Dates: ${d.start||'?'} – ${d.end||'?'}`, d:`Start: <code>${d.start||'?'}</code> · End: <code>${d.end||'?'}</code>. Keep under 366 days to avoid system limitations`},
        {t:`Days: ${d.days||'daily'}`, d:`Tick checkboxes for: <code>${d.days||'all days'}</code>`},
        {t:`Add class: ${cls} (${d.seats||'?'} seats)`, d:`Click <code>Add class</code> → select <code>${cls}</code> → Leg type: <code>From-To</code> → Seats: <code>${d.seats||'?'}</code>`},
        {t:'Save', d:`Click <code>Save</code>. AeroCRS generates all individual flights`},
        {t:'Verify in AVL', d:`Type <code>AVL</code> in search bar → search the route → confirm flights appear with prices`},
      ], `For the return leg (${to}→${fr}), repeat with a new flight number and swapped From/To`);
    }
  },
  booking: {
    trigger: t => (t.includes('book')||t.includes('reserv')) && (t.includes('how')||t.includes('one-way')||t.includes('one way')||t.includes('oneway')||t.includes('flight')) && !t.includes('round'),
    q: [
      {k:'from', ask:()=>`Departure airport code?`},
      {k:'to',   ask:()=>`Destination airport code?`},
      {k:'date', ask:()=>`Travel date?<br><span style="font-size:11.5px;color:#8b949e">e.g. <b>2026-07-15</b></span>`},
      {k:'pax',  ask:()=>`Number of adults?`},
      {k:'cls',  ask:()=>`Which class?<br><span style="font-size:11.5px;color:#8b949e">e.g. <b>YOV</b></span>`},
    ],
    reply: d => {
      const fr=(d.from||'').toUpperCase(), to=(d.to||'').toUpperCase(), cls=(d.cls||'YOV').toUpperCase();
      return S(`One-way booking: <b>${fr} → ${to}</b> on <b>${d.date||'your date'}</b>`,[
        {t:'Open AVL', d:`Type <code>AVL</code> in the search bar → click Search → the AVL popup opens`},
        {t:'Fill the search', d:`From: <code>${fr}</code> · To: <code>${to}</code> · Date: <code>${d.date||'?'}</code> · Adults: <code>${d.pax||1}</code> · Return date: leave empty. Click purple <code>Search Availability</code>`},
        {t:`Select class ${cls}`, d:`Click the flight in results → select <code>${cls}</code> class → enter PNR name if prompted → click purple <code>Book</code>`},
        {t:'Add Customer (purple)', d:`Click purple <code>Customer</code> → search existing profile or create new with email + phone`},
        {t:'Add Passenger (purple)', d:`Click purple <code>Passenger</code> → fill first name, last name, mandatory fields (red star = required) → click purple <code>Save</code>`},
        {t:'Assign seat (optional)', d:`Click seat icon on flight line → pick seat from map (e.g. <code>13A</code>) → Save`},
        {t:'Add ancillary (optional)', d:`Click <code>Ancillaries</code> → select service (e.g. Extra Baggage) → Save`},
        {t:'Payment (purple)', d:`Click purple <code>Payment</code> → select method (Cash, Card, etc.) → enter amount → Save. Receipt auto-generated`},
        {t:'Ticket (purple)', d:`Click purple <code>Ticket</code> → ticket number issued + invoice auto-generated. Booking is confirmed ✓`},
      ], `Always follow the purple buttons in order — they guide you through each required step`);
    }
  },
  roundtrip: {
    trigger: t => (t.includes('round')||t.includes('return')) && (t.includes('book')||t.includes('how')),
    q: [
      {k:'from',    ask:()=>`Departure airport code?`},
      {k:'to',      ask:()=>`Destination airport code?`},
      {k:'depDate', ask:()=>`Outbound date?`},
      {k:'retDate', ask:()=>`Return date?`},
      {k:'cls',     ask:()=>`Which class?`},
    ],
    reply: d => {
      const fr=(d.from||'').toUpperCase(), to=(d.to||'').toUpperCase(), cls=(d.cls||'YOV').toUpperCase();
      return S(`Roundtrip booking: <b>${fr} ⇄ ${to}</b>`,[
        {t:'Open AVL', d:`Type <code>AVL</code> in search bar → Search`},
        {t:'Search with both dates', d:`From: <code>${fr}</code> · To: <code>${to}</code> · Departure: <code>${d.depDate||'?'}</code> · Return: <code>${d.retDate||'?'}</code>. Click purple <code>Search Availability</code>`},
        {t:'Select both legs', d:`Select <code>${cls}</code> for outbound (left) AND return (right) → click purple <code>Book</code>`},
        {t:'Customer & Passenger', d:`Purple <code>Customer</code> → find or create. Purple <code>Passenger</code> → fill details → purple <code>Save</code>`},
        {t:'Seat — outbound', d:`Seat icon on outbound flight line → pick seat → Save`},
        {t:'Seat — return', d:`Seat icon on return flight line → pick seat → Save`},
        {t:'Ancillary — outbound', d:`Ancillaries → add service for outbound leg → Save`},
        {t:'Ancillary — return', d:`Ancillaries → add service for return leg → Save`},
        {t:'Payment', d:`Purple <code>Payment</code> → method → total amount for both legs → Save`},
        {t:'Ticket', d:`Purple <code>Ticket</code> → both legs confirmed under one PNR ✓`},
      ], `For roundtrip bookings, always add seats and ancillaries separately for each leg`);
    }
  },
  cancel: {
    trigger: t => (t.includes('cancel')||t.includes('refund')) && (t.includes('how')||t.includes('booking')||t.includes('pnr')),
    q: [
      {k:'pnr',    ask:()=>`PNR number to cancel?`},
      {k:'method', ask:()=>`Refund method?<br><span style="font-size:11.5px;color:#8b949e">Use original payment type: <b>Cash</b>, <b>Bank Transfer</b>, <b>Credit Card</b>, etc.</span>`},
      {k:'amount', ask:()=>`Refund amount?`},
    ],
    reply: d => S(`Cancel & refund PNR <b>${d.pnr}</b>`,[
      {t:'Open the PNR', d:`<code>CRM</code> → <code>Reservations</code> → search <code>${d.pnr}</code> → open`},
      {t:'Click "Cancel Ticket"', d:`Press <code>Cancel Ticket</code> in the toolbar`},
      {t:'Remove each flight service', d:`Click the <code>X</code> next to each flight service in the services list`},
      {t:'Click "Refund"', d:`Click the <code>Refund</code> button — only visible when the booking has received payments`},
      {t:`Select method: ${d.method||'Cash'}`, d:`Choose <code>${d.method||'Cash'}</code>. ⚠️ <b>Check the currency is correct</b> — must match original payment currency`},
      {t:`Enter amount: ${d.amount||'?'}`, d:`Type <code>${d.amount||'?'}</code> → click <code>Save</code>`},
      {t:'Confirm', d:`Refund shows as a minus in the pricing segment. PNR status updates automatically`},
    ], `Click the Log icon to see the complete timestamped record of this cancellation and refund`),
  },
  split: {
    trigger: t => t.includes('split') && (t.includes('how')||t.includes('pnr')||t.includes('booking')),
    q: [
      {k:'pnr', ask:()=>`PNR number to split?`},
      {k:'pax', ask:()=>`Name of passenger to move to new PNR?`},
    ],
    reply: d => S(`Split PNR <b>${d.pnr}</b>`,[
      {t:'Open the PNR', d:`<code>CRM</code> → <code>Reservations</code> → search <code>${d.pnr}</code> → open`},
      {t:'Click the Split icon', d:`Find the <code>✂ Split</code> icon in the <b>top-right</b> area of the PNR screen`},
      {t:'Approve the warning', d:`System warns it will cancel and re-ticket the PNR — click OK to confirm`},
      {t:'Select Passengers tab', d:`In the split screen, choose <code>Passengers</code> → select <code>${d.pax||'the passenger'}</code>`},
      {t:'Review transfer amount', d:`Amount is auto-calculated based on selection. You can adjust if needed`},
      {t:'Save', d:`Click <code>Save</code>. New PNR created. Funds appear as a deposit in new PNR`},
      {t:'Check new PNR status', d:`If funds not fully transferred → new PNR will be in <code>HN (Holding Need)</code> status. Must process payment + ticket before any changes`},
    ], `Cannot split? Check permissions: Administration → Users → enable "Allow split PNR" for your user`),
  },
  remark: {
    trigger: t => (t.includes('remark')||t.includes('note')) && (t.includes('add')||t.includes('how')),
    q: [
      {k:'pnr', ask:()=>`Which PNR?`},
      {k:'text', ask:()=>`Remark text?`},
      {k:'vis', ask:()=>`Visibility?<br><span style="font-size:11.5px;color:#8b949e"><b>internal</b> (staff only) · <b>email</b> (goes to passenger) · <b>manifest</b> (flight manifest) · <b>both</b></span>`},
    ],
    reply: d => S(`Add remark to PNR <b>${d.pnr}</b>`,[
      {t:'Open the PNR', d:`<code>CRM</code> → <code>Reservations</code> → open <code>${d.pnr}</code>`},
      {t:'Find Remarks section', d:`Scroll to the <code>Remarks</code> area in the booking`},
      {t:`Type: "${d.text||'your remark'}"`, d:`Enter text in the remarks field`},
      {t:'Set visibility', d:(()=>{const v=(d.vis||'').toLowerCase(); if(v.includes('both')||v.includes('all')) return `Check both <code>Email</code> and <code>Manifest</code> checkboxes`; if(v.includes('email')) return `Check <code>Email</code> checkbox — remark goes into the confirmation email`; if(v.includes('manifest')) return `Check <code>Manifest</code> checkbox — remark appears on the flight manifest`; return `Leave both unchecked for internal staff notes only`;})()},
      {t:'Save', d:`Click <code>Save</code>`},
    ], null),
  },
  checkin: {
    trigger: t => t.includes('check') && (t.includes('in')||t.includes('-in')) && (t.includes('how')||t.includes('do')||t.includes('process')),
    q: [],
    reply: () => ({type:'kb', key:'check-in'}),
  },
};

// ══════════════════════════════════════════════════
//  HELPERS
// ══════════════════════════════════════════════════
function cap(s){ return s?s.charAt(0).toUpperCase()+s.slice(1).toLowerCase():''; }

function codeFor(name){
  const n=name.toLowerCase().replace(/\s+/g,'');
  const m={paris:'CDG',london:'LHR',berlin:'BER',rome:'FCO',madrid:'MAD',amsterdam:'AMS',zurich:'ZRH',bern:'BRN',geneva:'GVA',dubai:'DXB',telaviv:'TLV',tlv:'TLV',newyork:'JFK','new york':'JFK',tokyo:'TYO',barcelona:'BCN',vienna:'VIE',warsaw:'WAW',prague:'PRG',budapest:'BUD',athens:'ATH',lisbon:'LIS',brussels:'BRU',stockholm:'ARN',oslo:'OSL',copenhagen:'CPH',helsinki:'HEL',bucharest:'OTP',sofia:'SOF',istanbul:'IST',abudhabi:'AUH',riyadh:'RUH',doha:'DOH',kuwait:'KWI',moscow:'SVO',cairo:'CAI',nairobi:'NBO',johannesburg:'JNB',lagos:'LOS',casablanca:'CMN',miami:'MIA',losangeles:'LAX',chicago:'ORD',toronto:'YYZ',singapore:'SIN',bangkok:'BKK',mumbai:'BOM',delhi:'DEL',beijing:'PEK',pek:'PEK',shanghai:'PVG',hongkong:'HKG',seoul:'ICN',sydney:'SYD',melbourne:'MEL',milan:'MXP',munich:'MUC',frankfurt:'FRA'};
  return m[n]||(name.length<=4?name.toUpperCase():name.slice(0,3).toUpperCase());
}

function tzFor(name){
  const n=name.toLowerCase().replace(/\s+/g,'');
  const m={paris:'Europe/Paris (CET/CEST)',london:'Europe/London (GMT/BST)',berlin:'Europe/Berlin (CET/CEST)',rome:'Europe/Rome (CET/CEST)',madrid:'Europe/Madrid (CET/CEST)',amsterdam:'Europe/Amsterdam (CET/CEST)',zurich:'Europe/Zurich (CET/CEST)',bern:'Europe/Zurich (CET/CEST)',geneva:'Europe/Zurich (CET/CEST)',vienna:'Europe/Vienna (CET/CEST)',prague:'Europe/Prague (CET/CEST)',budapest:'Europe/Budapest (CET/CEST)',warsaw:'Europe/Warsaw (CET/CEST)',brussels:'Europe/Brussels (CET/CEST)',stockholm:'Europe/Stockholm (CET/CEST)',oslo:'Europe/Oslo (CET/CEST)',copenhagen:'Europe/Copenhagen (CET/CEST)',helsinki:'Europe/Helsinki (EET/EEST)',bucharest:'Europe/Bucharest (EET/EEST)',athens:'Europe/Athens (EET/EEST)',sofia:'Europe/Sofia (EET/EEST)',istanbul:'Europe/Istanbul (TRT)',moscow:'Europe/Moscow (MSK)',dubai:'Asia/Dubai (GST)',abudhabi:'Asia/Dubai (GST)',riyadh:'Asia/Riyadh (AST)',doha:'Asia/Qatar (AST)',kuwait:'Asia/Kuwait (AST)',telaviv:'Asia/Jerusalem (IST/IDT)',cairo:'Africa/Cairo (EET)',nairobi:'Africa/Nairobi (EAT)',johannesburg:'Africa/Johannesburg (SAST)',lagos:'Africa/Lagos (WAT)',newyork:'America/New_York (EST/EDT)',miami:'America/New_York (EST/EDT)',chicago:'America/Chicago (CST/CDT)',losangeles:'America/Los_Angeles (PST/PDT)',toronto:'America/Toronto (EST/EDT)',beijing:'Asia/Shanghai (CST)',pek:'Asia/Shanghai (CST)',shanghai:'Asia/Shanghai (CST)',tokyo:'Asia/Tokyo (JST)',singapore:'Asia/Singapore (SGT)',bangkok:'Asia/Bangkok (ICT)',mumbai:'Asia/Kolkata (IST)',delhi:'Asia/Kolkata (IST)',hongkong:'Asia/Hong_Kong (HKT)',seoul:'Asia/Seoul (KST)',sydney:'Australia/Sydney (AEDT/AEST)',melbourne:'Australia/Melbourne (AEDT/AEST)'};
  return m[n]||null;
}

function S(intro, stepList, tip){ return {type:'steps', intro, steps:stepList, tip}; }

// ══════════════════════════════════════════════════
//  ROUTER
// ══════════════════════════════════════════════════
// Maps keywords → KB keys
const KB_MAP = [
  [['booking interval','min booking','minimum booking','interval','how close','how many hours','book online','minimum interval'], 'booking interval'],
  [['no result','not showing','not appear','not show','avl empty','avl no','flight not','doesn\'t show','cannot find','cant find'], 'no results'],
  [['fare type','ow fare','rt fare','ow/rt','combination fare','one way fare','round trip fare','roundtrip fare'], 'fare types'],
  [['pnr','passenger name record','booking entity','booking record','what is pnr','what\'s pnr'], 'pnr'],
  [['class field','classes sub','class settings','class module','all fields','class options','block voucher','void policy','ttl type','ptl','ticket validity','name change fee','show zero','cabin class','class group','class priority'], 'classes'],
  [['service load','s/l','sl field','aircraft configuration','service qty','max children','max infant'], 'service load'],
  [['dashboard','bi screen','sales graph','agency bar','credit limit bar','pax flown'], 'dashboard'],
  [['check-in','check in','checkin','board','boarding','manifest','dcs','departure control','no-show','noshow'], 'check-in'],
  [['cannot split','can\'t split','split error','unable to split','split permission','split button','split not working'], 'split cannot'],
  [['ttl','ptl','payment time limit','ticketing time limit','ticket time','booking expires','auto cancel'], 'ttl ptl'],
  [['amendment','amend','change booking','change flight','name change','reroute','re-route'], 'amendment'],
  [['payment option','payment method','how to pay','cash payment','bank transfer','deposit payment','pay at checkin','paypal','voucher payment','debitcard'], 'payment'],
  [['refund','issue refund','process refund','get money back'], 'refund'],
  [['void','void ticket','void policy'], 'void'],
  [['agent','agency','fare scheme','credit limit','reserve agency','cash basis','on invoice'], 'agents'],
  [['report','generate report','schedule report','export data'], 'reports'],
  [['mmb','manage my booking','self service','ibe portal'], 'mmb'],
  [['ancillary','ancillaries','extra baggage','meal option','seat selection','priority boarding','add service'], 'ancillary'],
  [['search bar','search command','search shortcut','avl command','pnr search'], 'search commands'],
  [['baggage allowance','default baggage','baggage level','baggage override'], 'baggage'],
  [['branding','fare branding','included service','service bundle','what\'s included','branding family'], 'branding'],
  [['group booking','groups ttl','group pnr','mass booking'], 'groups'],
  [['go7 network','ota network','airline network','network connection','gds destination'], 'go7 network'],
  [['pnl','adl','passenger name list','pnl adl'], 'pnl adl'],
  [['navigate','menu','module','sidebar','how to find','where is','left menu'], 'navigation'],
  [['via flight','one stop','transit','via stop'], 'via flight'],
  [['multileg','multi leg','multiple stop','multi stop'], 'multileg'],
  [['log','audit','history','who changed','who ticketed','action log','pnr log'], 'log'],
  [['email confirm','send email','print','confirmation','template','boarding pass print'], 'email print'],
  [['remark','remarks','add note','archive','attachment','upload file'], 'remark'],
  [['package','bundle','flight hotel','holiday package'], 'packages'],
  [['frequent passenger','ffp','loyalty','miles','points'], 'frequent passengers'],
];

function findKB(t) {
  for (const [keywords, key] of KB_MAP) {
    if (keywords.some(kw => t.includes(kw))) return key;
  }
  return null;
}

// ── Detect if a message is a question / KB lookup rather than an answer ──
// ── Detect vague follow-up questions that rely on conversation context ──
// e.g. "what is it?", "explain more", "why?", "tell me more", "huh?"
const VAGUE_FOLLOWUPS = [
  'what is it','what is that','what\'s it','what\'s that','what does it mean',
  'what does that mean','explain','explain more','explain it','explain that',
  'tell me more','more info','more details','elaborate','what do you mean',
  'why','why is that','why is it','why does it matter','why important',
  'how does it work','how does that work','and why','so what is it',
  'what','huh','what?','why?','how?','really?','and?','so?','meaning?',
  'i don\'t understand','don\'t understand','not clear','unclear','confused',
  'can you explain','please explain','what exactly','what exactly is',
];

function isVagueFollowup(t) {
  const clean = t.replace(/[?.!]/g,'').trim().toLowerCase();
  // Very short messages that are question-like
  if (clean.length <= 20 && /^(what|why|how|tell|explain|huh|and|so|more|meaning)/.test(clean)) return true;
  // Exact matches
  if (VAGUE_FOLLOWUPS.some(v => clean === v || clean.startsWith(v + ' ') || clean.endsWith(' ' + v))) return true;
  // Single word questions
  if (['what','why','how','huh','really','and','so'].includes(clean)) return true;
  return false;
}

// ── Map flow fields to KB keys so mid-flow "what is it?" resolves correctly ──
const FIELD_TO_KB = {
  // destination flow
  'baggage':   'baggage',
  'interval':  'booking interval',
  'name':      null,
  // class flow
  'cancelFee': 'classes',
  'cancelType':'classes',
  'amendFee':  'classes',
  'brand':     'branding',
  // fare flow
  'adult':     'fare types',
  'child':     'fare types',
  'infant':    'fare types',
  'tax1':      'fare types',
  'tax2':      'fare types',
  'cls':       'classes',
  // flight flow
  'num':       null,
  'dep':       'std',
  'arr':       'sta',
  'seats':     'service load',
  // booking flow
  'pax':       null,
  'date':      null,
};

// When the bot asks a question in a flow, track what field it's about
function getFieldContext(flowName, fieldKey) {
  const mapped = FIELD_TO_KB[fieldKey];
  if (mapped) return mapped;
  // Fallback: use the flow name itself
  const flowToKB = {
    destination: null,
    class: 'classes',
    fare: 'fare types',
    flight: null,
    booking: 'pnr',
    roundtrip: 'pnr',
    cancel: 'refund',
    split: 'split cannot',
    remark: 'remark',
    checkin: 'check-in',
  };
  return flowToKB[flowName] || null;
}

function isQuestion(t) {
  // Explicit question words
  if (/^(what|why|how|when|where|who|which|explain|tell me|describe|can you|difference|meaning of|what\'s|what is|what are|does|do i|should i|is it|isn\'t|aren\'t|don\'t|didn\'t)/.test(t)) return true;
  // Question mark anywhere
  if (t.includes('?')) return true;
  // Known KB topic words (not a short answer like "Paris" or "20")
  if (t.length > 15 && findKB(t)) return true;
  return false;
}

function route(text) {
  const t = text.toLowerCase().trim();

  // Reset commands always work
  if (/^(hi|hello|hey|start|menu|reset|help)$/i.test(t)) {
    state = {flow:null, step:0, data:{}};
    lastContext = {kbKey:null, flowField:null, flowName:null};
    return {type:'welcome'};
  }

  // ── VAGUE FOLLOW-UP: "what is it?", "why?", "explain more" ────────────
  // Uses lastContext to know what "it" refers to
  if (isVagueFollowup(t)) {

    // If we're mid-flow, explain the field being asked about
    if (state.flow) {
      const flow = FLOWS[state.flow];
      const qIdx = state.step;
      if (flow.q[qIdx]) {
        const fieldKey = flow.q[qIdx].k;
        const contextKey = getFieldContext(state.flow, fieldKey) || lastContext.kbKey;
        const currentQ = flow.q[qIdx].ask(state.data);
        if (contextKey && KB[contextKey]) {
          return {type:'kb_midflow', key: contextKey, resume: currentQ};
        }
        // No KB match — explain what we asked generically
        return {type:'explain_field', fieldKey, flowName: state.flow, resume: currentQ};
      }
    }

    // If no active flow, use lastContext
    if (lastContext.kbKey && KB[lastContext.kbKey]) {
      return {type:'kb', key: lastContext.kbKey};
    }

    // Nothing to refer to
    return {type:'no_context'};
  }

  // ── ACTIVE FLOW: check if this is a mid-flow question ─────────────────
  if (state.flow) {
    const flow = FLOWS[state.flow];
    const qIdx = state.step;

    if (!flow.q[qIdx]) {
      state = {flow:null, step:0, data:{}};
    } else {
      const kbKey = findKB(t);
      const looksLikeQuestion = isQuestion(t);

      // Check if it triggers a completely different flow
      let triggersNewFlow = false;
      for (const [key, f] of Object.entries(FLOWS)) {
        if (key !== state.flow && f.trigger(t)) { triggersNewFlow = true; break; }
      }

      if ((kbKey || looksLikeQuestion) && !triggersNewFlow) {
        const currentQ = flow.q[qIdx].ask(state.data);
        // Track context so follow-up "what is it?" works
        lastContext = { kbKey: kbKey || getFieldContext(state.flow, flow.q[qIdx].k), flowField: flow.q[qIdx].k, flowName: state.flow };
        if (kbKey) return {type:'kb_midflow', key: kbKey, resume: currentQ};
        return {type:'unknown_midflow', resume: currentQ};
      }

      // Real answer — save and advance
      // Update context to this field before moving on
      lastContext = { kbKey: getFieldContext(state.flow, flow.q[qIdx].k), flowField: flow.q[qIdx].k, flowName: state.flow };
      state.data[flow.q[qIdx].k] = text.trim() || null;
      state.step++;
      if (state.step < flow.q.length) {
        // Update context to the NEW question being asked
        lastContext.kbKey = getFieldContext(state.flow, flow.q[state.step].k);
        lastContext.flowField = flow.q[state.step].k;
        return {type:'question', text: flow.q[state.step].ask(state.data)};
      }
      const result = flow.reply(state.data);
      state = {flow:null, step:0, data:{}};
      if (result && result.type === 'kb') return {type:'kb', key: result.key};
      return result;
    }
  }

  // ── NO ACTIVE FLOW ─────────────────────────────────────────────────────

  // Try guided flows
  for (const [key, flow] of Object.entries(FLOWS)) {
    if (flow.trigger(t)) {
      if (flow.q.length === 0) {
        const r = flow.reply({});
        state = {flow:null, step:0, data:{}};
        return r;
      }
      state = {flow:key, step:0, data:{}};
      // Track context for first question
      lastContext = { kbKey: getFieldContext(key, flow.q[0].k), flowField: flow.q[0].k, flowName: key };
      return {type:'question', text: flow.q[0].ask({})};
    }
  }

  // KB lookup — track for follow-ups
  const kbKey = findKB(t);
  if (kbKey) {
    lastContext = { kbKey, flowField: null, flowName: null };
    return {type:'kb', key: kbKey};
  }

  return {type:'unknown'};
}

// ══════════════════════════════════════════════════
//  DOM
// ══════════════════════════════════════════════════
const msgsEl=document.getElementById('msgs'), inpEl=document.getElementById('inp'), btnEl=document.getElementById('sendBtn');

function scrollBottom(){ setTimeout(()=>{msgsEl.scrollTop=msgsEl.scrollHeight;},50); }
function esc(s){ return String(s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;'); }
function inline(s){
  return esc(s)
    .replace(/\*\*(.+?)\*\*/g,'<b>$1</b>')
    .replace(/`([^`]+)`/g,'<code>$1</code>');
}

function parseMd(text) {
  const lines=text.split('\n');
  let html='';
  for(const line of lines){
    const t=line.trim();
    if(!t){html+='<div style="height:6px"></div>';continue;}
    if(t.startsWith('**') && t.endsWith('**') && !t.slice(2,-2).includes('**')){html+=`<div style="font-size:13.5px;font-weight:600;color:#e6edf3;margin:10px 0 4px">${inline(t)}</div>`;continue;}
    const bm=t.match(/^[-•]\s+(.+)/);
    if(bm){html+=`<div style="display:flex;gap:7px;margin:2px 0;font-size:13px;color:#8b949e"><span style="flex-shrink:0;color:#3d444d">›</span><span>${inline(bm[1])}</span></div>`;continue;}
    const nm=t.match(/^(\d+)\.\s+\*\*(.+?)\*\*:?\s*(.*)/);
    if(nm){html+=`<div style="display:flex;gap:8px;margin:3px 0;font-size:13px"><span style="color:#0a84ff;font-weight:600;flex-shrink:0">${nm[1]}.</span><span><b style="color:#e6edf3">${esc(nm[2])}</b>${nm[3]?': '+inline(nm[3]):''}</span></div>`;continue;}
    const nm2=t.match(/^(\d+)\.\s+(.+)/);
    if(nm2){html+=`<div style="display:flex;gap:8px;margin:3px 0;font-size:13px"><span style="color:#0a84ff;font-weight:600;flex-shrink:0">${nm2[1]}.</span><span>${inline(nm2[2])}</span></div>`;continue;}
    html+=`<div style="margin-bottom:4px;font-size:13.5px;line-height:1.6">${inline(t)}</div>`;
  }
  return html;
}

function buildStepsEl(data){
  const wrap=document.createElement('div');
  const intro=document.createElement('div');intro.className='bubble';intro.innerHTML=data.intro;wrap.appendChild(intro);
  const card=document.createElement('div');card.className='steps-card';
  data.steps.forEach((s,i)=>{
    const row=document.createElement('div');row.className='step-row';
    row.innerHTML=`<div class="snum">${i+1}</div><div class="stxt"><strong>${inline(s.t)}</strong><span>${inline(s.d)}</span></div>`;
    card.appendChild(row);
  });
  wrap.appendChild(card);
  if(data.tip){const tip=document.createElement('div');tip.className='tip';tip.innerHTML=`💡 ${inline(data.tip)}`;wrap.appendChild(tip);}
  const chips=document.createElement('div');chips.className='chips';chips.style.marginTop='8px';
  const c=document.createElement('div');c.className='chip';c.textContent='← Back to menu';c.onclick=()=>send('hi');chips.appendChild(c);
  wrap.appendChild(chips);
  return wrap;
}

function addUserMsg(text){
  const w=document.createElement('div');w.className='msg user';
  w.innerHTML=`<div class="av">Y</div><div class="mbody"><div class="bubble">${esc(text)}</div></div>`;
  msgsEl.appendChild(w);scrollBottom();
}

function addBotMsg(content, chips){
  const w=document.createElement('div');w.className='msg bot';
  const body=document.createElement('div');body.className='mbody';
  if(typeof content==='string'){const bub=document.createElement('div');bub.className='bubble';bub.innerHTML=content;body.appendChild(bub);}
  else body.appendChild(content);
  if(chips) body.appendChild(buildChips(chips));
  w.innerHTML=`<div class="av">AI</div>`;w.appendChild(body);msgsEl.appendChild(w);scrollBottom();
}

function addTyping(){
  const w=document.createElement('div');w.className='msg bot';w.id='typing';
  w.innerHTML=`<div class="av">AI</div><div class="mbody"><div class="typing-bub"><div class="tdot"></div><div class="tdot"></div><div class="tdot"></div></div></div>`;
  msgsEl.appendChild(w);scrollBottom();
}
function removeTyping(){ document.getElementById('typing')?.remove(); }

function buildChips(pairs){
  const chips=document.createElement('div');chips.className='chips';
  pairs.forEach(([lbl,q])=>{const c=document.createElement('div');c.className='chip';c.textContent=lbl;c.onclick=()=>send(q);chips.appendChild(c);});
  return chips;
}

inpEl.addEventListener('input',()=>{inpEl.style.height='auto';inpEl.style.height=Math.min(inpEl.scrollHeight,120)+'px';});
inpEl.addEventListener('keydown',e=>{if(e.key==='Enter'&&!e.shiftKey){e.preventDefault();send(inpEl.value);}});
btnEl.addEventListener('click',()=>send(inpEl.value));

function send(text){
  text=text.trim();if(!text)return;
  inpEl.value='';inpEl.style.height='auto';
  const isHi=/^(hi|hello|hey|start|menu|reset|help)$/i.test(text);
  if(!isHi) addUserMsg(text);
  addTyping();
  setTimeout(()=>{
    removeTyping();
    const r=route(text);

    if(r.type==='welcome') {
      showWelcome();
    } else if(r.type==='question') {
      addBotMsg(`<div class="bubble">${r.text}</div>`);

    } else if(r.type==='steps') {
      addBotMsg(buildStepsEl(r));

    } else if(r.type==='kb') {
      const key=r.key||r;
      const entry=KB[key];
      if(entry) addBotMsg(`<div class="bubble">${parseMd(entry)}</div>`);
      else addBotMsg(`<div class="bubble">I don't have a specific article on that. Try <a href="https://support.aerocrs.com" target="_blank" style="color:#79c0ff">support.aerocrs.com</a></div>`);

    } else if(r.type==='kb_midflow') {
      // Answer the question, then remind them where we left off
      const entry=KB[r.key];
      addBotMsg(`<div class="bubble">${entry ? parseMd(entry) : "I don't have details on that specific topic."}</div>`);
      setTimeout(()=>{
        addBotMsg(`<div class="bubble" style="border-left:2px solid #0a84ff;padding-left:10px;margin-left:2px">↩ <b>Back to your question:</b><br><br>${r.resume}</div>`);
      }, 400);

    } else if(r.type==='unknown_midflow') {
      addBotMsg(`<div class="bubble">I'm not sure about that — check <a href="https://support.aerocrs.com" target="_blank" style="color:#79c0ff">support.aerocrs.com</a> for more details.<br><br><span style="color:#8b949e">↩ Let's continue:</span><br><br>${r.resume}</div>`);

    } else if(r.type==='explain_field') {
      // They asked "what is it?" mid-flow but we have no KB entry — give a generic explanation of the field
      const fieldExplanations = {
        baggage: `<b>Default Baggage (kg)</b> is the standard checked baggage allowance for passengers booking flights to/from this destination. For example, 20 means each passenger can check in 20kg for free. Set to 0 if you want to control baggage per class or fare instead.`,
        interval: `<b>Minimum Booking Interval</b> is how many hours before departure customers can still book online. E.g. if set to 2, the flight stops being bookable on the website 2 hours before it departs. Agents can still book after this window.`,
        brand: `<b>Branding Family</b> defines what services are included in this class — like hand baggage, seat selection, or meals. You set it up in advance and assign it to classes so passengers see "What's included" on the booking page.`,
        cancelFee: `<b>Cancellation Fee</b> is how much passengers are charged if they cancel a ticketed booking under this class. It can be a fixed amount (e.g. $50) or a percentage of the fare.`,
        amendFee: `<b>Amendment Fee</b> is the charge for changing a booking — like changing the flight date or name. Usually a fixed amount per PNR.`,
        seats: `<b>Seats</b> is how many seats in this class are available for booking on this flight. It cannot exceed the total capacity of the Service Load (aircraft).`,
        dep: `<b>STD (Scheduled Time of Departure)</b> is the planned local departure time. Must be in HH:MM format (e.g. 08:30). AeroCRS uses the destination's timezone to calculate flight duration automatically.`,
        arr: `<b>STA (Scheduled Time of Arrival)</b> is the planned local arrival time at the destination. Must be HH:MM format. Used with the destination timezone to calculate flight duration.`,
      };
      const explanation = fieldExplanations[r.fieldKey] || `That field is part of the <b>${r.flowName}</b> setup in AeroCRS. Check <a href="https://support.aerocrs.com" target="_blank" style="color:#79c0ff">support.aerocrs.com</a> for full details.`;
      addBotMsg(`<div class="bubble">${explanation}</div>`);
      setTimeout(()=>{
        addBotMsg(`<div class="bubble" style="border-left:2px solid #0a84ff44;padding-left:10px">↩ <b>Back to your question:</b><br><br>${r.resume}</div>`);
      }, 400);

    } else if(r.type==='no_context') {
      addBotMsg(`<div class="bubble">I'm not sure what "it" refers to — could you be more specific? For example:<br><br>
        <span style="color:#8b949e">• "What is the booking interval?"</span><br>
        <span style="color:#8b949e">• "Explain the fare types"</span><br>
        <span style="color:#8b949e">• "What is a Service Load?"</span></div>`);

    } else {
      addBotMsg(`<div class="bubble">I didn't catch that. Try asking about a specific topic:</div>`,
        [['✈ Destination','How do I create a destination?'],['🏷 Class','How do I create a class?'],['💰 Fare','How do I create a fare?'],['⚡ Flight series','How do I create a flight series?'],['📋 One-way booking','How do I book a one-way flight?'],['🔍 AVL not showing','Why is my flight not showing in AVL?'],['✂ Split PNR','How do I split a PNR?'],['✕ Cancel & refund','How do I cancel and refund?']]);
    }
  }, 250+Math.random()*200);
}

function showWelcome(){
  const w=document.createElement('div');w.className='msg bot';
  const body=document.createElement('div');body.className='mbody';
  const bub=document.createElement('div');bub.className='bubble';
  bub.innerHTML=`Hi! I'm <b>Tiny Isaac</b> 👋<br><br>I know AeroCRS GO7 inside out — every screen, every field, every workflow. Ask me anything or tap a shortcut:`;
  body.appendChild(bub);
  body.appendChild(buildChips([
    ['✈ Create destination','How do I create a new destination?'],
    ['🏷 Create a class','How do I create a class?'],
    ['💰 Create a fare','How do I create a fare?'],
    ['⚡ Create flight series','How do I create a flight series?'],
    ['📋 One-way booking','How do I book a one-way flight?'],
    ['🔄 Roundtrip booking','How do I book a roundtrip?'],
    ['✂ Split a PNR','How do I split a PNR?'],
    ['✕ Cancel & refund','How do I cancel and refund?'],
    ['❓ Booking interval','What is the booking interval?'],
    ['🔍 AVL not showing','Why is my flight not showing in AVL?'],
    ['📊 Fare types','Explain the 3 fare types'],
    ['💳 Payment options','What payment options are available?'],
    ['📋 Check-in','How do I do check-in?'],
    ['📈 Dashboard','What does the dashboard show?'],
    ['🏷 All class fields','Explain all the fields in the class screen'],
    ['✈ Service Load','What is a Service Load?'],
  ]));
  w.innerHTML=`<div class="av">AI</div>`;w.appendChild(body);msgsEl.appendChild(w);scrollBottom();
}

showWelcome();
