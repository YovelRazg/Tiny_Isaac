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

'5 steps': `**The 5 Steps Required Before Flights Appear in AVL**

AeroCRS requires exactly 5 things to be set up correctly before flights appear in search results. This is the official setup order:

1. **Destinations** — set up all the stations you are operating in. Each destination needs a code, timezone, and optional default baggage + booking interval.
2. **Service Loads** — set up all configurations of your equipment (Aircraft, Train, Ferry, Bus, etc.). Defines seat capacity.
3. **Classes** — set up a list of your selling classes with policies, visibility settings, and fare mode.
4. **Fares** — set up pricing structure and fares for all your routes and classes. Must have active sell dates.
5. **Flight / Route Series** — set up your service schedule and load flights according to your schedule. Must be Active with class assigned.

**Completing all 5 steps correctly will result in your inventory being displayed and ready to be booked on CRS, IBE, and connected distribution channels.**

If any one of these 5 is missing or misconfigured — flights will NOT appear in AVL search.`,

'book a flight': `**How to Book a Flight in AeroCRS**

The key rule: **always follow the purple button** — it shows you the next required step.

**Step 1 — Open AVL:**
Type **AVL** in the search bar → click Search. In the AVL popup fill in:
- **Agency**: select agency or leave as direct client
- **Departure date**: departure date
- **Return date**: leave empty for one-way
- **From / To**: destinations
- **Adults / Children / Infants**: passenger counts
Click purple **Search Availability**.

**Step 2 — Select the flight:**
Results show: departure/arrival times, flight number, free seats, trip duration, available classes with prices.
Select a class for outbound (left) and inbound (right) if roundtrip.
Write the **PNR name** — may not be mandatory depending on your system settings.
Click purple **Book**.

**Step 3 — Customer:**
Click purple **Customer**. Search for existing customer or create new with email and phone. (Skip for agent bookings.)

**Step 4 — Passengers:**
Click purple **Passenger**. Fill in passenger info. **Red star = mandatory field.** Click purple **Save**.

**Step 5 — Payment:**
Click purple **Payment**. Select payment type and enter amount.

**Step 6 — Ticket:**
Click purple **Ticket**. The system automatically generates an invoice when the ticket is issued.`,

'booking interval': `**Website Minimum Booking Interval**

This controls how close to departure customers can still book a flight **online**.

**Where to set it:** Operations administrations → Destinations → open destination → **"Website Min Booking Interval (hrs)"** field.

**How it works:**
- If set to **2 hours**: once a flight is within 2 hours of departure, it disappears from the website. Customers can no longer book online.
- Agents can still book manually in the back-office system after this window closes.
- Setting **0** = no restriction, customers can book right up to departure.

**Typical values:** 2 to 4 hours.

**Note:** For agent users, this interval can also be controlled per-user in Administration → Users settings. If an agent can't book a last-minute flight, check this setting.`,

'payment': `**Payment Options in AeroCRS**

The Payment button only turns **purple** (becomes available) after customer and passenger details have been entered.

**All payment methods:**
- **3G / Credit card provider** — most clients use 3G. GO7 can implement with your CC supplier.
- **Bank Transfer** — after receiving bank payment, select and enter the confirmation code.
- **Cash** — customer/agency pays in cash.
- **Cheque** — enter cheque details and number.
- **DebitCard** — requires approval number (e.g. mPesa mobile money).
- **Deposit** — utilize from the deposit amount the agency/customer already has with your company.
- **Pay@checkin** — customer pays at check-in counter when they arrive.
- **PayPal** — standard PayPal payment.
- **Voucher** — agencies can pay with a voucher.

**Note:** You can block voucher payments for specific classes using the **Block Voucher** checkbox in the class settings.`,

'refund': `**How to Issue a Refund**

The refund option is **only available for bookings that have received payments** (funds).

**Steps:**
1. Open the PNR
2. Click the **Refund** button
3. Refund popup opens — select the refund method (Bank Transfer, Cash, Cheque, etc.)
4. Enter the refund amount. **Make sure the currency is correct.**
5. Click **Save**

After saving: the refund shows under the pricing segment as a **minus amount**.

**If the booking is still ticketed:** First click Cancel Ticket → click X next to each flight service → then click Refund.

**Partial refunds:** You can enter any amount less than the total paid.`,

'split': `**Split Booking in a PNR**

Use split when passengers under the same PNR need to travel differently (different flight, time, or destination). You can also split by **Services** — moving a service with all passengers to a new booking.

**When split is available:** Only on ticketed PNRs. The feature may not be available in all packages.

**How to split:**
1. Locate the PNR and open it
2. Click the **Split booking icon** in the top-right area of the PNR screen
3. Alert appears: the system will cancel and re-ticket the PNR — **approve and confirm**
4. In the split screen, choose **Passengers** or **Services**
5. Select passengers/services to move
6. The amount to transfer is **auto-calculated** based on selection — you can change it
7. Click **Save**

**After the split:**
- A new PNR is created
- Transferred funds appear as a **deposit** in the new PNR
- Under Remarks in the new PNR: link back to the original PNR

**HN status:** If the original PNR is ticketed and you don't transfer all funds to the new PNR, the new PNR is in **HN (Holding Need)** status. You must process payment and ticket it before any amendments or cancellations.

**MAX deposit limit:** If the remaining deposit in the original PNR exceeds the user's MAX deposit limit, the original PNR also goes into HN status until a refund is processed.

**PN status:** Users with the "Allow PN status" permission can have new PNRs in **PN (Pending)** instead of HN — allowing amendments before balancing.`,

'split cannot': `**Unable to Split a Booking — Troubleshooting**

If you click Split but get an error, the issue is **user permissions**.

**Check these 3 permissions in Administration → Users → your user account:**

1. **"Allow split PNR"** — if NOT checked, split is completely disabled for this user. This is the most common cause.
2. **"Cancel Past Tickets"** — only needed if splitting a past PNR (PNR whose first service date has already passed).
3. **"Split services"** — needed if you can open the split window but cannot split the services tab.

**For agent users:** check the same permissions in Agents → CRS Agents.

Ask your system administrator to enable the relevant permissions.`,

'no results': `**No Results on Flight Search — Full Troubleshooting Guide**

When AVL search returns no results, work through this checklist:

**1. Check Flight Series (Operations → Flight series 2):**
Open the specific flight series and check:
- Is the **Active** checkbox checked for the flight date you're searching?
- Is **Closed** unchecked?
- Is your class listed in the Classes section with seats > 0?

**2. Check Class settings (Marketing → Classes):**
- Is **"Show to Direct Customers"** checked? (needed for CRS/direct bookings)
- Is **"Show to Agents"** checked? (needed for agent bookings)
- Is **"Show on Web"** checked? (needed for website/IBE bookings)
- Is **"Use Only OW Fares"** checked? — if yes, only OW-type fares work. See Fare Types.

**3. Check Fare settings (Marketing → Fares) — most common problem:**
- Is the **Sell End** date in the future? This is **the #1 most common mistake** — if Sell End is past, the fare won't show even if everything else is correct.
- Does the **Start Date** cover the flight date you're searching?
- Is the fare **Active**?
- Check **Show (hours)** and **Expiry (hours)** — these might be hiding the fare.

**4. User/Agent restrictions:**
- Non-agent user: specific classes may be restricted → Administration → Users
- Agent user: class restrictions → Agents → CRS Agents or Agents → Agencies
- Agent fare scheme: if a scheme is assigned, only fares in that scheme show. If "See Generic Schemes" is NOT checked in agency settings → agent sees no generic fares.

**5. Destination issues:**
- Two destinations with the same code: fare points to one record, search uses the other
- Min Booking Interval: the departure is too soon for online booking`,

'create fares': `**How to Create Fares in AeroCRS**

Fares are one of the 5 steps required to get AVL results. Go to Marketing → Fares → click Add New.

**All fare fields explained:**

**Basic settings:**
- **Active** — must be Yes for the fare to show
- **From / To** — the route for this fare (e.g. TLV → PEK)
- **Basis** — fare basis code shown on the ticket (reference only)
- **Charge Type** — how the fare is charged
- **Start/End Date** — which departure dates this fare covers
- **Sell Start/End** — when this fare can be sold. **Sell End must be in the future or fare won't show!**
- **Show (hours)** — fare only shown in last X hours before departure. 0 = always shown.
- **Expiry (hours)** — fare expires X hours before departure. 0 = never expires.
- **Min Stay / Max Stay** — for RT fares, min/max days at destination. 0 = no restriction.
- **Class** — mandatory. Links fare to a class.
- **Baggage** — overrides destination default. 0 = ignore.
- **Brand** — fare branding (defines included services shown to passengers)

**Pricing fields:**
- **OW-ADL** — one-way adult fare
- **OW-CHD** — one-way child fare
- **OW-INF** — one-way infant fare
- **OW-TAX1 to OW-TAX4** — 4 one-way tax fields
- **RT-ADL/CHD/INF** — round-trip fare per leg. Enter HALF the total RT price (system × 2). E.g. if total RT is 180, enter 90.
- **RT-TAX1 to RT-TAX4** — round-trip taxes per leg (also enter half)
- **Charge TAX on return** — On both legs / First leg only / Second leg only

**Fare Type:**
- **OW fare** — shows only on one-way searches. Always same price.
- **OW/RT combination** — shows on both OW and RT searches. Fill OW price in row 1, RT per-leg in row 2.
- **RT fares** — shows only when BOTH departure and return dates searched. Use OW fields only. Must create for BOTH directions. Class must have "Use OW fares only" checked.
- **Important:** OW and RT types only work with classes set as "Use OW fares only".

**VAT:** percentage added on top (enter 10 for 10%). Can also charge VAT on TAX.`,

'fare types': `**Fare Types in AeroCRS — Complete Guide**

The Fare Type switch is in the central part of the fare window. 3 types:

**1. OW Fare (One Way)**
The simplest type. Shows on every search of the route. Price is always the same — whatever you enter in the first price row. Use this for standard one-way pricing.

**2. OW/RT Combination**
Shows on the route you set (even without return date) AND on the opposite route but only when the user searches for a round trip (fills both departure and return dates).
- Fill OW price in **row 1**
- Fill per-leg RT price in **row 2**
- Total RT price = row 2 × 2 (system multiplies automatically)
- **Important:** The combination fare does NOT appear on the opposite route for one-way searches. Create a separate fare for the return direction.

**3. RT Fare (Round Trip only)**
Only shows when customer searches with BOTH departure AND return dates.
- Works only in **pairs** — must create RT fares for BOTH directions (e.g. BER→MAD and MAD→BER)
- Fill only the **first row** of prices (OW fields)
- The class MUST have **"Show Only OW Fares"** checked
- If "Show Only OW Fares" is NOT checked → RT fares won't work`,

'classes': `**Classes Sub-Module — Complete Field Reference**

Location: Marketing → Classes (also Operations administrations → Classes)

Classes are used in flight series and fares. They control booking rules, visibility, pricing policies, and service levels.

**Identity:**
- **Class Code** — 1-3 character code shown in AVL (e.g. Y, YOV, ECO)
- **Class H1 code** — single character ONLY — for GDS/external systems
- **Class GDS code** — single character ONLY
- **Class Name** — descriptive name (Economy, Business)
- **Cabin Class** — Economy, Business, First
- **Class Group** — group for reporting
- **Priority (asc)** — display order in AVL. Higher number = shown higher in the list.

**Visibility (all must be checked as appropriate):**
- **Show on Web** — customers on website can book
- **Show to Direct Customers** — direct customers in CRS can book
- **Show to Agents** — agents can book
- **Show on GO7 Network** — visible to GO7 Network OTAs
- **Block MMB changes** — prevents customers from cancelling/amending via the IBE/website

**Fare Settings:**
- **Use only OW fares** — forces system to use one-way fares only. Required for RT fare type to work.
- **Show zero fares** — allows selling at zero fare under this class

**Cancellation Policy** (applies only to TICKETED PNRs):
- Up to **4 cancellation periods** (hours before departure)
- Each period: Fee type (Fixed/Percentage) + Value + Include TAX option
- Leave all zeros = no cancellation fee
- **VAT** — apply VAT percentage to cancellation and amendment fees

**Amendment Policy:**
- **Amendment Fee** — leave 0 for no amendment fee
- Up to **4 amendment periods** with fees per period
- **Re-routing Amendment Policy** — separate fee for route changes (up to 4 periods)
- **Allow free name change for agents** — lets agency users name-change freely
- **Name change fee** + fee type
- **Name change hour limit** — grace period (hours after ticketing) for free name changes

**Timing:**
- **TTL (hr)** — Ticketing Time Limit in hours from booking creation
- **Groups TTL (hr)** — separate TTL for group bookings
- **PTL (min)** — Payment Time Limit in minutes (0 = use company default)
- **PTL in TTL (min)** — payment time limit within the TTL period
- **Ticket validity (hr)** — hours after ticketing during which changes are allowed

**Other:**
- **Void Policy** — minutes after ticketing during which void/undo is allowed
- **Block Voucher** — prevents voucher payments for bookings with this class`,

'pnr': `**The Booking Entity (PNR) — Passenger Name Record**

A PNR holds all related records for a booking. One booking can have:
- Multiple passengers
- Multiple flight services
- Multiple receipts and invoices
- Seat assignments, ancillaries, remarks, attachments

**Key rule:** A booking can be related to only ONE direct customer OR one agency — not both.

**PNR Statuses:**
- **OK** — ticketed and confirmed
- **HN (Holding Need)** — payment required before ticketing or amendments can be made
- **PN (Pending)** — less strict than HN; amendments allowed before finalizing
- **XX** — cancelled

**To find a PNR:** Type the PNR number directly in the search bar and press Search.

**Actions inside a PNR:** view/edit flights, add passengers, process payments, assign seats, add ancillaries, add remarks, upload files to Archive, view full action Log, send email confirmation, split, cancel and refund.`,

'hn status': `**HN (Holding Need) Status**

HN means the PNR needs a payment before it can be ticketed or amended.

**Most common cause:** After a split, if not all funds are transferred to the new PNR → new PNR goes into HN.

**Also happens when:** The remaining deposit in the original PNR exceeds the user's MAX deposit limit after a split.

**How to resolve:**
1. Open the HN PNR
2. Click the purple **Payment** button
3. Enter the outstanding amount
4. Click Save
5. Then click the purple **Ticket** button

Only after ticketing can you make amendments or cancellations.

**PN vs HN:** Users with "Allow PN status after split" permission get new PNRs in PN (Pending) instead of HN — PN allows amendments before balancing, giving more flexibility.`,

'agents': `**Agency Types in AeroCRS**

There are 4 agency types. The difference lies in how payment and booking flow is managed:

**On Invoice Agency**
Pays after a specific "Credit days" period once a ticket is issued. At end of period the agency pays covering multiple bookings. Good for trusted high-volume agencies.
→ Agents → On Invoice Agency

**Reserve Agency**
Can make bookings but must pay first to finalize the ticket.
→ Agents → Reserve Agency

**Cash Basis Agency**
Cannot secure a booking unless payment is made. Booking kept only until PTL.
→ Agents → Cash Basis Agency

**Deposit Agency**
Pays an upfront deposit. Balance used across multiple bookings — deducted automatically.
→ Agents → Deposits sub-module

**Agent Fare Schemes:**
Assign special fare schemes to specific agencies — they only see fares in their scheme.
If no scheme AND "See Generic Schemes" NOT enabled in agency settings → agent sees NO fares.
→ Agents → Agent Fare Schemes`,

'service load': `**Service Loads Sub-Module**

Location: Operations administrations → Service Loads

A Service Load defines the configuration of your transport equipment (aircraft, train, ferry, bus, etc.).

**Key fields:**
- **Service Load Name** — your name for this configuration (e.g. "Air 320 - 180 seats")
- **Service Qty** — maximum number of passengers (adults + children) for this equipment
- **Max Children** — maximum children allowed
- **Max Infants** — maximum infants allowed
- **IATA Identifier** — IATA aircraft/equipment code
- **ICAO Identifier** — ICAO aircraft code
- **Seat Map** — visual seat map layout (contact GO7 support to load seat maps)

**How it works:** When creating a flight series, you select the S/L (Service Load). The total seats you assign to classes on that flight cannot exceed the Service Qty.

**Changing a Service Load on a flight with a seat map:** There's a specific process for this — see the article "Changing Service Loads with a seat map enabled" in the Knowledge Base.`,

'ttl ptl': `**PTL and TTL — Time Limits for Bookings**

Both are set at the CLASS level in Marketing → Classes.

**TTL (Ticketing Time Limit):**
- Time in **hours** from booking creation within which the PNR must be ticketed
- If not ticketed within TTL, the booking auto-expires/cancels
- **TTL (hr)** — for regular bookings
- **Groups TTL (hr)** — separate limit for group bookings
- 0 = no limit, use company default

**PTL (Payment Time Limit):**
- Time in **minutes** from booking creation within which payment must be received
- **PTL (min)** — general payment time limit (0 = company default)
- **PTL in TTL (min)** — payment time limit specifically within the TTL period

**Ticket validity (hr):**
- After a ticket is issued, number of hours during which changes/amendments are still allowed
- After this expires, the booking is locked

**To see bookings approaching their TTL deadline:** CRM → TTL View`,

'check-in': `**How to Do Check-In in AeroCRS**

**Step 1 — Open the flight for check-in first:**
Go to Operations → Flight screen → select the flight → click **"Open for Check-in"**

**Step 2 — Go to the check-in screen:**
Check-in module → Check-in sub-module → select the flight from the list

**Check-in screen sections:**

**Filter bar (top):**
- Search by PNR
- Filter by destination/route
- Filter by check-in status
- **Complete DCS** button — connects to Departure Control System
- **Close FLT** — closes flight from further changes
- Print template dropdown (manifest, boarding pass)

**Passenger list fields:**
- **PNR** — click to open the booking directly
- **INF** — checkbox if passenger carries an infant
- **FF** — frequent flyer number
- **ID/PP#** — passport or ID number
- **Nationality** — passenger nationality
- **Seat** — assign from seat map
- **B/Pass Ident.** — boarding pass color tag
- **BG/Tag#** — baggage tag number
- **NOP** — number of baggage pieces
- **KG** — baggage weight in kilograms
- **Status** — check-in status (Checked-in, No-show, etc.)

**Color indicators after check-in:**
- Green/highlighted = checked in / boarded
- Red = no-show
- Yellow = check-in open, status not yet selected`,

'dashboard': `**Dashboard Screen**

Access: Click the **Dashboard** link at the top of the system. Requires permission — ask your administrator if you can't see it.

**Filters:**
- Date range selector
- Source filter: All (agents + direct), Direct clients only, Agents only, or a specific agent

**Agency credit bar:** Shows each agency's proximity to their booking/credit limit. Red = near limit, Green = safe.

**Graphs:**
- **Graph 1** — Sales made in the selected period (hover each day for details)
- **Graph 2** — Passengers flown in the selected period

**Pie charts** — Sales analysis broken down by category (hover for details)

**Summary numbers (for selected period + source):**
- **Sales** — total sales amount created
- **Funds** — total payments received
- **Invoices** — total invoices issued
- **Vouchers** — total vouchers created
- **Passengers** — number of passengers flown
- **Bookings** — number of PNRs created`,

'navigation': `**Navigating AeroCRS**

**Left sidebar:** Click any module name to expand its sub-modules:
- CRM, Operations, Marketing, Operations administrations, Administrations, Agents, Check-in, Crew, Packages, Distribution, Frequent Passengers, Reports, Accounting, etc.

**Search bar (top) — fastest navigation:**
- **?** — shows ALL available search commands
- **AVL** — opens the availability/booking popup
- Type a **PNR number** — opens that booking directly
- Type an **invoice number** — opens that invoice
- Type a **flight number + date** — shows that specific flight

**Favorites:**
- Click the **heart icon (♥)** on any screen to save it as a favorite
- Up to **10 favorites per user**
- Favorites appear in the top navigation bar for one-click access

**Sorting:** Click any column header to sort (blue arrow shows direction — ascending/descending)

**Pagination:** 13 records per page. Navigate with 1, 2, 3, Next at the bottom right.`,

'log': `**The PNR Log — Complete Audit Trail**

**To access:** Open any PNR → click the **Log icon** in the toolbar.

**What it records (timestamped with user name):**
- Who opened/viewed the booking and when
- All modifications — what changed and who changed it
- Payment additions
- Ticket issuance
- Cancellations
- Refund processing
- Email confirmations sent
- Any automatic system actions

**Why it's essential:**
- Resolving disputes ("Did we book that flight?")
- Staff accountability and auditing
- Investigating errors ("Who cancelled this PNR?")
- Compliance and record-keeping

The log is permanent and tamper-proof — it cannot be deleted or edited.`,

'email print': `**Sending Email Confirmation or Printing from a PNR**

**To send email:**
1. Open the PNR
2. Click the **envelope (email) icon** in the toolbar
3. Select the **template** (e.g. Booking Confirmation, Ticket, Itinerary, Cancellation)
4. Select the **language**
5. Check **"Attach Invoice"** to include the invoice PDF
6. Click **Send** — goes to the passenger's email address on file

**To print:**
1. Click the **printer icon** in the PNR toolbar
2. Select the template
3. A PDF is generated for printing or saving

**Templates** are configured in Administrations → Ref Templates sub-module. Different templates can be set for different languages and purposes.`,

'remark': `**Remarks and Attachments in a PNR**

**Adding a remark:**
1. Open the PNR → find the **Remarks** section
2. Type your text (e.g. "VIP passenger", "wheelchair required")
3. Set visibility:
   - **Email checkbox** — remark appears in the passenger's confirmation email
   - **Manifest checkbox** — remark appears on the flight manifest
   - Both unchecked = internal staff notes only
4. Click **Save**

**Adding an attachment (Archive):**
1. Open PNR → go to the **Archive** section
2. Click **Upload**
3. Select your file (passport copy, visa, permit, medical certificate, etc.)
4. Files are stored against the PNR and visible to all staff

**Viewing the Log:**
Click the **Log icon** for a full timestamped history of every action on this PNR.`,

'ancillary': `**Ancillaries — Optional Services on a Booking**

Ancillaries are paid optional services added to a booking beyond the base fare.

**Common ancillaries:**
- Extra baggage
- Specific seat selection
- Meals
- Priority boarding
- Sports equipment
- Musical instruments
- Travel insurance

**To add an ancillary:**
1. Open the booking
2. Click **Ancillaries**
3. Select the service
4. Set quantity if applicable
5. Click **Save**

**For roundtrip bookings:** add ancillaries separately for each flight leg.

**To configure ancillaries:** Marketing → Ancillaries → set up services with prices and weight limits.`,

'baggage': `**Baggage Allowance — 3 Levels in AeroCRS**

Baggage is controlled at 3 levels. Each overrides the one above it:

**Level 1 — Destination default:**
Operations administrations → Destinations → **Default Baggage (kg)** field.
- Applies to all flights to/from this destination
- 0 = no default, controlled at class or fare level

**Level 2 — Fare level:**
Marketing → Fares → **Baggage** field.
- Overrides the destination default for this specific fare
- 0 = ignore, use destination default

**Level 3 — Branding/Class level:**
The branding family linked to the class defines included baggage for that class — configured in branding setup.

**Rule: the more specific setting always wins.** Fare > Destination. Branding > Fare.`,

'branding': `**Fare Branding — Defining Included Services**

Branding families group services that are automatically included when a passenger books a specific class or fare.

**What branding controls:**
- Hand baggage allowance (included or paid)
- Checked baggage (included kg or 0kg)
- Seat selection (free, paid, or not allowed)
- Meals (included or not)
- Priority boarding
- Lounge access
- Other ancillary inclusions

**Where to configure:**
- Marketing → Classes → **Branding** dropdown → select a pre-configured brand
- Marketing → Fares → **Brand** field → apply brand to a specific fare

**Why it matters:** This is what passengers see on the booking page under "What's included." It drives upselling between fare families (e.g. Light vs Comfort vs Business).

The branding itself is set up in Marketing → Fare Branding sub-module.`,

'mmb': `**MMB — Manage My Booking**

MMB is the self-service portal where passengers can manage their bookings online via the IBE (website).

**What passengers can do in MMB:**
- View their booking
- Cancel or amend their flight (if allowed by class settings)
- Select seats
- Add ancillaries
- Check in online (if online check-in is enabled)

**To block MMB changes for a class:**
Marketing → Classes → check **"Block MMB changes"** → passengers with that class cannot cancel or amend via the website.

**Hold booking:**
Passengers can hold a booking without payment for a set period — configured in IBE/Hold Booking settings.`,

'void': `**Void Policy — Undoing a Ticket**

The Void Policy is set at the CLASS level in Marketing → Classes.

**What it does:**
After ticketing, there's a grace period (in minutes) during which you can VOID the ticket — essentially "undo" the ticketing as if it never happened. This is different from cancelling.

**Fields:**
- **Void Policy** — the period in minutes after ticketing during which void is allowed
- **Fee type** + **Value** — fee charged for voiding (can be 0 for no fee)

**When to use void:**
Correcting errors made during ticketing — wrong passenger, wrong flight, etc. Much cleaner than cancel + refund.

**After the void period expires:** You must use the full Cancel + Refund process instead.`,

'search commands': `**AeroCRS Search Bar — All Commands**

The search bar at the top is the fastest way to navigate. Type and click Search:

- **?** — shows the complete list of ALL available commands
- **AVL** — opens the availability/booking search popup
- **PNR number** (e.g. 28855502) — opens that booking directly
- **Invoice number** — opens that invoice
- **Flight number + date** — shows that specific flight

**Pro tip:** Staff who know the search commands can navigate anywhere in 2 seconds — much faster than clicking through menus. The search bar works from any screen.`,

'amendment': `**Making Amendments to a Booking**

An amendment is any change to a ticketed booking: changing flight date, passenger name, re-routing, etc.

**Amendment fees** are set in the CLASS (Marketing → Classes):
- Up to **4 amendment periods** based on hours before departure
- Each period has a fee type (Fixed/Percentage) and value
- **Re-routing Amendment Policy** — separate fee specifically for route/destination changes
- **Name change fee** — specific fee for name changes only
- **Name change hour limit** — grace period (hours after ticketing) where name changes are free
- **Allow free name change for agents** — agents can name change without fee

**How to amend a booking:**
1. Open the PNR in CRM → Reservations
2. Make the required changes
3. The system calculates any amendment fee based on class policy
4. Process payment for the amendment fee if applicable
5. Re-ticket the booking`,

'ttl view': `**TTL View Sub-Module**

Location: CRM → TTL View

Shows all bookings that are approaching their **Ticketing Time Limit (TTL)** deadline.

Use this screen to:
- See which bookings will auto-expire soon if not ticketed
- Prioritize which bookings need immediate payment and ticketing
- Avoid losing bookings due to TTL expiry

Bookings shown here are still in a non-ticketed status with a TTL set in their class settings.`,

'groups': `**Group Bookings**

Group bookings work similarly to regular bookings but with special time limit handling.

**Groups TTL:** Classes have a separate **Groups TTL (hr)** — often longer than individual TTL — giving time to collect passenger names after initial booking.

**How groups work:**
1. Search via AVL as normal
2. Enter the number of passengers (group size)
3. Complete the booking process
4. Passenger names can be added later, before the Groups TTL expires

**Managing groups:** CRM → Groups sub-module shows all active group bookings.`,

'commission': `**Commissions in AeroCRS**

Commissions can be set for agents based on bookings they make.

**Types of commissions:**
- **A.Commissions** — standard agent commissions
- **G.Commissions** — group booking commissions

**Setup:** Agents → Commissions sub-module

Commissions are calculated automatically when agents make bookings. They appear in reports and accounting modules.`,

'discount': `**How to Issue a Discount**

Discounts can be applied to bookings to reduce the price.

**To issue a discount on a PNR:**
1. Open the PNR in CRM → Reservations
2. Find the discount/pricing section
3. Enter the discount amount or percentage
4. Save

Discounts are tracked in the booking and appear in the invoice. They can also be configured as automatic discounts for specific fare schemes or agent types.`,

'error message': `**I See an Error Message — Troubleshooting**

If you encounter a system error in AeroCRS:

**First steps:**
1. Take a screenshot of the exact error message (include the full screen)
2. Note exactly what you were doing when the error appeared
3. Note the time it happened

**How to take a screenshot:** See the "Taking a screenshot" article in the Troubleshooting section.

**Submit a support ticket:**
Go to support.aerocrs.com → Submit a request → include your screenshot and description.

**Common errors:**
- Permission errors → contact your administrator to check user permissions
- "No results" on search → see the No Results on Flight Search troubleshooting guide
- Payment failures → check with your payment provider integration`,

'destinations advanced': `**Destinations — Full Configuration Guide**

**Field indicators:**
- **Red asterisk** = mandatory (Code, Name, Timezone)
- **Blue asterisk** = unique field — cannot be duplicated across records (e.g. email)

**Cannot delete — only deactivate:** Maintaining database integrity for connected PNRs and flight records.

**Code setup:** Use 3-letter IATA or 4-letter ICAO. If none exists, create an internal code (e.g. PORT1). Cannot be empty.

**Timezone — critical:** All flight timings use the LOCAL time of the airport. A user in Canada booking a Tel Aviv flight must enter Tel Aviv local time. Flight timezone ALWAYS overrides user profile timezone.

**DCS Communication:**
- **PNL (Passenger Name List)** — send initial passenger list to DCS at set time (e.g. 24 or 48 hours before departure)
- **ADL (Addition Deletion List)** — updates after PNL for any changes/cancellations. ADL Continuous sends updates right until departure.
- **Communication method:** Email (free) or SITA/SA address (charged per character)

**GDS/LDS connection override:** Regardless of internal code, the GDS LDS Connection dropdown standardizes the destination for Skyscanner, Kayak, Amadeus, etc.

**Show on Web / CRS Availability:** Controls if destination appears on the website or in the booking system.`,

'father child': `**Father/Child Destination Logic**

Used for non-standard routes such as safari operations or remote airstrips.

**How it works:**
- A flight is configured from Point A to a **Father** destination
- Passengers actually book specific **Child** destinations under that father
- Multiple child destinations can exist under one father

**Accommodation Mandatory (child setting):**
If checked, the passenger MUST select a hotel or lodge during booking — preventing them being stranded at a remote airstrip without accommodation.

**Child destination settings OVERRIDE standard booking flows.** Child configuration takes precedence over the parent.

**Use case:** Safari airlines, island routes, private airstrip networks.`,

'override logic': `**Complete Override Hierarchy — Every Override in AeroCRS**

Understanding which setting wins over another is critical. Here is every override in the system:

**── PRICING & FEES ──**

1. **Void Policy overrides Cancellation Policy**
If a cancellation fee is normally 75%, a Void Policy can reduce it to $0 if the cancellation happens within the set void window (e.g. first 60 minutes after booking). Void Policy always wins during its time window.

2. **Branding rules override Class cancellation/amendment rules (until time limit)**
A fare family/branding can have more flexible amendment or cancellation rules than the class. These branding rules override the class rules — UNTIL a specific time limit (e.g. 24 hours before flight) is reached, at which point the class rules take over.

3. **Similarity level overrides name change penalty**
If a name change has fewer character differences than the configured similarity threshold (e.g. fixing a typo), the system automatically overrides the penalty and charges nothing. If it exceeds the threshold, the full penalty applies.

4. **Free Pricing overrides all fare prices**
A user with the Free Pricing permission can manually override any fare or ancillary price to any value including zero, before ticketing.

5. **Maximum deposit limit blocks ticketing (overrides ticket action)**
If a booking is overpaid beyond the allowed maximum deposit limit, the system BLOCKS ticketing regardless of whether the booking is otherwise complete.

6. **Class-level amendment periods override each other by time**
Up to 4 amendment periods can be set per class. The closest period to departure takes priority (e.g. period at 24h before departure overrides the 48h period as the flight gets closer).

**── BAGGAGE ──**

7. **Fare baggage overrides Destination baggage**
Setting a baggage value in a fare overrides the destination default. Setting it to 0 reverts to the destination default.

8. **Branding/Class level overrides Fare level (for included services)**
The branding family linked to a class defines included baggage — this overrides the fare-level baggage setting for what is shown as "included."

**── VISIBILITY & AVAILABILITY ──**

9. **Flight-level visibility overrides Class-level visibility**
"Show on Web" and other visibility settings at the flight series level have HIGHER priority than the same settings at the class level.

10. **Fare Sell End date controls availability (overrides flight being active)**
Even if a flight is active and the flight date is valid, if the fare's Sell End date has passed the fare will NOT show in AVL search — regardless of everything else being correctly configured.

11. **Show (hours) / Expiry (hours) override standard fare visibility**
Fares with Show or Expiry hours set will only appear or disappear within those windows — overriding the normal fare availability.

12. **Yield show/expire overrides standard fare visibility based on load factor**
When Caring Yield is configured, the fare appears or disappears based on seat fill percentage — overriding time-based visibility during that load range.

**── TIMEZONES & TIMING ──**

13. **Flight Timezone overrides User Profile Timezone**
All flight-related processes (STD, STA, booking intervals) operate in the local time of the departure/arrival airports — regardless of where the user is or what their profile timezone is set to.

14. **GMT overrides local timezone for scheduled reports**
All automated report delivery times are in GMT. Local timezone settings have no effect on report scheduling.

15. **PTL overrides TTL when booking is close to departure**
If a booking is made very close to the flight time, a shorter PTL (e.g. 1 hour) supersedes the standard TTL (e.g. 48 hours) because the seat is inventory-sensitive.

16. **Website Minimum Booking Interval overrides online bookability**
Once a flight is within the Min Booking Interval window, it is no longer bookable online — overriding the flight being active and available.

**── DESTINATIONS & ROUTING ──**

17. **Child destination settings override Father/standard booking flows**
Child destination configurations (like Accommodation Mandatory) take precedence over the parent destination and standard booking flows.

18. **GDS/LDS Connection dropdown overrides internal destination code**
Regardless of what internal code the airline uses, the GDS/LDS Connection dropdown standardizes the destination for all API and GDS integrations.

**── USERS & PERMISSIONS ──**

19. **"Lock ticket cancellation after check-in" overrides general cancellation rights**
Once a passenger is checked in or marked as no-show, this setting prevents any cancellation — overriding the user's standard cancel permissions.

20. **PNR lock overrides all other agents' ability to edit**
Once an agent locks a PNR, no other agent can make changes unless they have the specific override permission.

21. **"Book only direct" permission overrides agent assignment**
Users with this permission cannot assign bookings to agencies regardless of other settings.

22. **"See all for agents" overrides standard agent fare scheme restrictions**
This permission forces the system to show all flights and classes to an agent — bypassing their assigned fare scheme restrictions.

23. **"Cancel Past Tickets" permission overrides standard cancellation date limits**
Without this permission, users cannot cancel PNRs whose service date has already passed.

**── CHECK-IN ──**

24. **Online check-in must close before counter check-in opens**
If both are open simultaneously, the PSS and DCS may assign the same seat to two different passengers. Online check-in closure must happen first — it overrides the DCS assignment process.

**── GENERAL RULE ──**
More specific always wins over more general. Closer to the transaction always wins over further away.`,

'permissions': `**User Permissions in AeroCRS**

**Where:** Administration > Users (individual) or Administration > User Groups (group-level)

**4 permission levels per module (The Four-Checkbox Logic):**
1. **Read** — can see the module in the menu
2. **New** — can create new records
3. **Update** — can save changes. If disabled, Save button does not appear.
4. **Delete** — can remove records (highly restricted)

**Group vs. User-level:**
- Group permissions control access to entire modules (e.g. restrict user to Check-in module only)
- User-level permissions = granular control over sensitive actions

**Key individual permissions:**
- **Cancel pass tickets** — required to cancel non-revenue/staff tickets. Without it, the red X cancel icon does not appear.
- **Allow split PNR** — required to use the split function
- **Cancel Past Tickets** — needed to cancel PNRs whose service date has already passed
- **Free Pricing** — allows agent to manually change any fare to any value including zero before ticketing. Considered dangerous.
- **Charter Free Pricing** — same as free pricing but for charter operations
- **Pay at Check-in** — allows booking without immediate payment (VIP/invoiced clients)
- **Allow validity change** — allows extending ticket validity to unlock a frozen booking
- **Book only direct** — restricts user from assigning bookings to agencies
- **See all for agents** — override showing all flights and classes to an agent
- **Lower class amendments only** — restricts agent to only downgrade class changes
- **PTL/TTL extension limit** — admins can set max hours agents can extend a PNR time limit`,

'2fa': `**Two-Factor Authentication (2FA) and Security**

**Setup:**
1. Check "Require two-factor authentication" during user creation
2. On first login, user scans a QR code using Google Authenticator (or similar)
3. "User two-factor authentication enabled" is automatically checked once done

**Password requirements:** Minimum 7-8 characters including numbers, one uppercase letter, one special character. Admins can check "Require password change at login" for new users.

**Login lockouts:**
System tracks "Login attempts." If user is blocked after too many failed attempts, admin must manually reset the "Login attempts" field to zero to restore access.`,

'ptl ttl advanced': `**PTL and TTL — Complete Logic**

**PTL (Payment Time Limit):**
Measured from the MOMENT OF BOOKING. Minutes the customer has to pay before system auto-deletes the reservation. Example: 10 or 30 minutes for website bookings.

**TTL (Ticket Time Limit):**
Measured BACKWARD from the flight date. Hours before flight by which booking must be officially ticketed. Primarily used for agencies.
Agency strategy: agents delay ticketing until just before TTL to allow changes/cancellations without triggering airline penalties.

**PTL overrides TTL close to departure:**
If booking is made very close to flight time, a shorter PTL supersedes the standard TTL — the seat is inventory-sensitive.

**Ticket Validity (different from TTL):**
Defined in class settings. How many hours/days after booking a ticket remains active for changes. Once expired, booking is LOCKED.

**Validity Override:** User with "Allow validity change" permission can extend validity date to unlock a frozen booking.`,

'pnr locking': `**PNR Locking**

An agent can lock a PNR to prevent other agents from making changes to it.

**How:** Open PNR > use the Lock PNR function. Other agents see it as locked and cannot edit.

**Override:** Only users with the specific override permission can modify a locked PNR.

**Use case:** Prevents conflicts when multiple agents work on the same booking simultaneously.`,

'name change': `**Name Change Rules and Similarity Logic**

**Similarity Level (the key override):**
Set in Administration > Users > Company Settings.
- If name change has fewer character differences than the similarity threshold (e.g. fixing a typo like Shmit to Smith) — system AUTOMATICALLY overrides the penalty and charges nothing.
- If change exceeds the threshold — system identifies it as a new person and applies the name-change penalty fee.

**Name change hour limit (class setting):** Grace period after ticketing during which name changes are free.

**Allow free name change for agents (class setting):** Lets agency users name-change without any fee.

**Standard name change fee:** Set in Marketing > Classes > Name change fee + fee type.`,

'financial overrides': `**Financial Settings and Overrides**

**Free Pricing:**
When enabled, agent can click any fare or ancillary and manually change it to any value including zero, before ticketing. Considered dangerous. Also exists as Charter Free Pricing for charter operations.

**Pay at Check-in:**
Allows confirming a PNR without immediate payment. For VIP customers or invoiced clients. Can be blocked for standard passengers.

**Overpayment and Maximum Deposit Limit:**
A booking becomes overpaid (negative balance) when a service is cancelled or amended to a cheaper class.
The Maximum Deposit Limit blocks ticketing if overpaid by more than the allowed limit.
Example: max deposit = $1, booking overpaid by $1.01 = cannot ticket.

**Open Service:**
Allows manually adding non-inventory items into a PNR: local taxes, custom fees, special charges.`,

'yield management': `**Yield Management in AeroCRS**

Controls WHEN and HOW fares are shown based on time and seat availability.

**Time-based (Show/Expiry hours in fare settings):**
- **Show (hours):** Fare only appears in the last X hours before departure. 0 = always shown.
- **Expiry (hours):** Fare disappears X hours before departure. 0 = never expires.
- Use case: Last-minute fares, early bird windows

**Load-based (Caring Yield):**
- **Yield show:** Minimum load factor (%) for fare to appear. Example: 80 = fare only shows after 80% of seats sold.
- **Yield expire:** Maximum load factor (%) at which fare disappears.
- Use case: Promo price only appears when plane is mostly empty

**Sales windows:**
- **Sell Start / Sell End:** Controls when fare is visible for purchase (not when flight operates)
- Use for early bird promotions or flash sales

**Selling days:** Select specific days of the week on which fare is valid.`,

'charter': `**Charter Flights in AeroCRS**

For one-time flights without full inventory configuration.

**How to create:**
Use the Charter option instead of regular Flight Series. Creates a one-time point-to-point flight without the full 5-step setup.

**Pricing options:**
- Per mile calculation: system auto-calculates based on origin/destination coordinates
- Manual flat rate: use Charter Free Pricing permission to enter any price

**Charter Free Pricing permission:** Similar to standard Free Pricing — allows setting any price manually. Considered dangerous.

**Use case:** Ad-hoc charter operations, private group flights, one-time routes.`,

'database': `**AeroCRS Database Structure**

**Core table relationships:**
- **PNR** is the central entity — everything connects through it
- PNR connects to: Passengers, Tickets, Payments (including vouchers, table: LE)
- **IMV (Inventory)** — every individual service line on a PNR. Connects to FLT (flight) via DST ID.
- **SRV (Service)** — where pricing is stored. IMV holds the service line; SRV holds the price.
- **IT (Item Type)** — categorizes services into ~40 types: fly, ancillary, sell-C, discount, etc.

**Report building rule:** Must follow existing database relationships. Cannot connect arbitrary tables.
Example: to connect Payments to Passengers, link Payments > PNR > Passengers (not directly).

**How to identify table and field names (self-learning):**
1. Open any page in the system
2. Right-click on a field > Inspect
3. Look at the HTML id or name attribute
4. Prefix = table name (e.g. DST = destinations, USR = users)
5. Text after = field name (e.g. DST_timezone, USR_name)`,

'reports advanced': `**Reports in AeroCRS — Full Guide**

**4 report categories:** PNR reports, Passenger reports, Payment reports, Invoice reports

**Operational reports:**
- **Manifest** — complete passenger list for a flight
- **SSR (Special Service Request)** — passengers needing assistance (wheelchairs, meals) so staff can prepare
- **Cashier Report** — daily reconciliation of cash and credit card transactions

**Management reports:**
- **Route Summary** — revenue and passenger counts per route; identifies top-performing flights
- **Class Availability** — remaining seats in every fare class; used for revenue management
- **Booking Analysis** — bookings by date, flight, fare class

**How to schedule automated reports:**
1. Select report type (PNR, Passenger, Payment, Invoice)
2. Choose delivery: Email or SFTP (external providers like OAG use SFTP)
3. Set data period (e.g. all services scheduled for tomorrow)
4. Set frequency (daily, weekly)
5. Set delivery time in **GMT** (always GMT — overrides all local timezones)
6. Choose format: CSV, PDF, or both
7. Save — system sends automatically`,

'cargo': `**Cargo in AeroCRS**

Airlines can manage cargo bookings through the system.

**Station restriction:**
An agent in Warsaw can ONLY process cargo originating from Warsaw. The station restriction overrides general cargo access — even with the cargo permission enabled, they cannot accept cargo from other stations.

**Cargo permission:** Must be enabled per user under Cargo module permissions.`,

'open service': `**Open Service**

Allows manually adding non-inventory items directly into a PNR.

**What you can add:** Local taxes, custom fees, special charges, any item not in standard inventory.

**How to use:** Open PNR > Open Service button > enter description and price > Save.

**Permission required:** Open Service permission must be enabled for the user.

**Use case:** Airport-specific fees, local taxes not configured in the fare, custom charges for special services.`,

'pnl adl': `**PNL/ADL — Passenger Name List / Addition Deletion List**

Standard airline messaging formats for sharing passenger data with ground handlers, airports, and DCS systems.

**PNL (Passenger Name List):**
Sent at a set time before departure (e.g. 48 or 24 hours). Contains the complete passenger list at that moment.
Set timing in: Operations administrations > Destinations > PNL settings.

**ADL (Addition Deletion List):**
Sent AFTER the PNL for subsequent booking changes. ADL Continuous = updates sent continuously right until departure.

**Communication methods:**
- Email — free
- SITA/SA address — secure airline messaging network, charged per character

**Used for:** Ground handlers, airports, government/border systems, codeshare partners, DCS.`,

'check-in sync': `**Check-in Synchronization — Online vs. Airport Counter**

**Critical rule:** Online check-in MUST be closed before airport counter check-in opens.

**Why:** The PSS and external DCS (Departure Control System) may not sync in real time. If both are open simultaneously, two systems could assign the same seat to two different passengers.

**Recommended timing:** Close online check-in approximately 3 hours before departure, then open counter check-in.

**How to open a flight for check-in:** Operations > Flight screen > select flight > click "Open for Check-in"`,

'infant': `**Booking an Infant**

When including an infant on a booking:
1. Complete the booking with the adult passenger
2. In passenger details, find the infant passenger
3. **Manually check the checkbox to attach the infant to a specific adult**
4. This step is NOT automatic — it must be done manually

**Why it matters:** Infants must be attached to an adult for manifests, safety records, and check-in to work correctly.`,

'mass fare': `**Mass Fare Update — Excel Import/Export**

For bulk fare changes without editing each record individually.

**To UPDATE existing fares:**
1. Marketing > Fares > Special Export — download current fares as CSV
2. Modify prices in Excel
3. Use the Update button to re-import
4. System uses the **Fair ID column** to identify which records to update — DO NOT delete this column

**To CREATE new fares:**
1. Download the CSV template
2. **Delete the Fair ID column entirely**
3. Fill in new fare data
4. Use the Upload button
5. System creates new records

**Key rule:** Fair ID present = UPDATE existing. Fair ID absent = CREATE new.`,


// ══════════════════════════════════════════════════
};

// ══════════════════════════════════════════════════
//  GUIDED FLOWS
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
  [['5 steps','5 step','five steps','setup order','system setup','setup process','setup basics','basic setup','inventory setup'], '5 steps'],
  [['book a flight','how to book','booking process','new booking','make a booking','take a booking','start a booking'], 'book a flight'],
  [['booking interval','min booking','minimum booking','interval','how close','how many hours','book online','minimum interval','website interval','last minute book'], 'booking interval'],
  [['no result','not showing','not appear','not show','avl empty','avl no','flight not','doesnt show','cannot find','cant find','flight missing','why not showing','not in avl','no flights'], 'no results'],
  [['create fare','how to create fare','fare fields','fare setup','add new fare','new fare','all fare fields','fare screen'], 'create fares'],
  [['fare type','ow fare','rt fare','ow/rt','combination fare','one way fare','round trip fare','roundtrip fare','fare types explained'], 'fare types'],
  [['pnr','passenger name record','booking entity','booking record','what is pnr','whats pnr','what is a pnr'], 'pnr'],
  [['hn status','holding need','hn booking','pnr in hn','why is pnr hn','pnr hn'], 'hn status'],
  [['split booking','split pnr','split a booking','how to split','split passengers','split services'], 'split'],
  [['cannot split','cant split','split error','unable to split','split permission','split button','split not working','split issue','split icon'], 'split cannot'],
  [['class field','classes sub','class settings','class module','all class fields','class options','block voucher','void policy','ttl class','ticket validity','name change fee','show zero','cabin class','class priority','class screen','block mmb'], 'classes'],
  [['service load','s/l field','aircraft configuration','service qty','what is sl','what is service load'], 'service load'],
  [['dashboard','bi screen','sales graph','agency bar','credit limit bar','pax flown','dashboard screen'], 'dashboard'],
  [['check-in','check in','checkin','how to check in','board','boarding','departure control','no-show','noshow','checkin screen','open for checkin'], 'check-in'],
  [['ptl','ttl','payment time limit','ticketing time limit','ticket time','booking expires','auto cancel','time limit','groups ttl'], 'ttl ptl'],
  [['ttl view','ttl screen','approaching ttl','expiring bookings'], 'ttl view'],
  [['amendment','amend','change booking','change flight','name change','reroute','re-route','how to amend','make amendment'], 'amendment'],
  [['payment option','payment method','how to pay','cash payment','bank transfer','deposit payment','pay at checkin','paypal','voucher payment','debitcard','payment types','payment options'], 'payment'],
  [['refund','issue refund','process refund','get money back','how to refund','how to issue refund'], 'refund'],
  [['void','void ticket','void policy','undo ticket','reverse ticket'], 'void'],
  [['agent type','agency type','agency types','reserve agency','cash basis','on invoice','deposit agency','types of agency'], 'agents'],
  [['fare scheme','agent fare scheme','scheme','generic scheme'], 'agents'],
  [['report','generate report','schedule report','export data','reports database'], 'reports'],
  [['mmb','manage my booking','self service','ibe portal','customer self'], 'mmb'],
  [['ancillary','ancillaries','extra baggage','meal option','seat selection','priority boarding','add service','add ancillary','optional service'], 'ancillary'],
  [['search bar','search command','search shortcut','avl command','pnr search','how to search'], 'search commands'],
  [['baggage allowance','default baggage','baggage level','baggage override','baggage field'], 'baggage'],
  [['branding','fare branding','included service','service bundle','whats included','branding family','brand field'], 'branding'],
  [['group booking','groups ttl','group pnr','mass booking','how groups work'], 'groups'],
  [['go7 network','ota network','airline network','network connection','gds destination'], 'go7 network'],
  [['pnl','adl','passenger name list','pnl adl'], 'pnl adl'],
  [['navigate','menu','module','sidebar','how to find','where is','left menu','navigation'], 'navigation'],
  [['via flight','one stop','transit','via stop','creating via'], 'via flight'],
  [['multileg','multi leg','multiple stop','multi stop'], 'multileg'],
  [['log','audit trail','full history','who changed','who ticketed','action log','pnr log','booking history','who did'], 'log'],
  [['email confirm','send email','print confirmation','email template','boarding pass print','send confirmation','print booking'], 'email print'],
  [['remark','remarks','add note','archive','attachment','upload file','add remark','internal note'], 'remark'],
  [['package','bundle','flight hotel','holiday package'], 'packages'],
  [['frequent passenger','ffp','loyalty','miles','points'], 'frequent passengers'],
  [['commission','agent commission','group commission'], 'commission'],
  [['discount','issue discount','apply discount'], 'discount'],
  [['error message','system error','error in system','error screen'], 'error message'],
  [['father child','child destination','father destination','safari','accommodation mandatory','remote airstrip'], 'father child'],
  [['override','what overrides','overrides what','priority order','which overrides','void overrides','branding overrides','override logic','override hierarchy','fare override','timezone override','visibility override'], 'override logic'],
  [['permission','user permission','what permission','need permission','cancel permission','split permission','free pricing','pay at checkin permission','allow split','book only direct','user group','4 checkbox','read new update delete','module access'], 'permissions'],
  [['2fa','two factor','authentication','google authenticator','qr code','login blocked','login attempt','password requirement','password reset','security setup'], '2fa'],
  [['ptl ttl','time limit','payment limit','ticket limit','ticket validity','validity override','allow validity','extend validity','pnr expires','booking expires advanced','agency ttl'], 'ptl ttl advanced'],
  [['pnr lock','lock pnr','locked booking','locked pnr','pnr locked'], 'pnr locking'],
  [['name change','similarity level','name penalty','typo name','name change fee','similar name','character difference'], 'name change'],
  [['free pricing','manual price','override price','charter free pricing','overpayment','deposit limit','max deposit','pay checkin','open service financial'], 'financial overrides'],
  [['branding setup','fare family','comfort plus','light fare','branding override','fare family override'], 'branding'],
  [['yield','caring yield','load factor','yield management','show hours','expiry hours','last minute fare','early bird','selling days'], 'yield management'],
  [['charter','one time flight','charter flight','charter pricing','per mile'], 'charter'],
  [['database','database structure','imv table','srv table','pnr table','flt table','dst table','it table','report relation','database relation'], 'database'],
  [['infant','book infant','attach infant','infant checkbox','infant adult'], 'infant'],
  [['adl continuous','pnl timing','dcs communication','sita address','pnl setup'], 'pnl adl'],
  [['check-in sync','online checkin close','counter checkin','dcs sync','double seat','seat conflict'], 'check-in sync'],
  [['open service','manual fee','local tax','custom charge','non inventory'], 'open service'],
  [['cargo station','cargo limit','warsaw cargo','cargo permission'], 'cargo'],
  [['mass fare','fair id','bulk fare','excel fare','special export','mass update fare'], 'mass fare'],
  [['destination advanced','red asterisk','blue asterisk','deactivate destination','show on web destination'], 'destinations advanced'],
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
  'what is it','what is that','whats it','whats that','what does it mean',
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
  if (/^(browse|topics|show topics|all topics|topic list|what can you do|what do you know|keywords)$/i.test(t)) {
    return {type:'topics'};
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

// For user-input text — escapes HTML then applies markdown
function inline(s){
  return esc(s)
    .replace(/\*\*(.+?)\*\*/g,'<b>$1</b>')
    .replace(/`([^`]+)`/g,'<code>$1</code>');
}

// For trusted KB content — preserves existing <code> tags, only converts markdown
function inlineKB(s){
  return String(s)
    .replace(/&/g,'&amp;')
    .replace(/\*\*(.+?)\*\*/gs,'<b>$1</b>')
    .replace(/`([^`]+)`/g,'<code>$1</code>');
}

function parseMd(text) {
  const lines=text.split('\n');
  let html='';
  for(const line of lines){
    const t=line.trim();
    if(!t){html+='<div style="height:6px"></div>';continue;}
    // Section heading: **text** alone on a line
    if(t.startsWith('**') && t.endsWith('**') && !t.slice(2,-2).includes('**')){
      html+=`<div style="font-size:13.5px;font-weight:600;color:#e6edf3;margin:10px 0 4px">${inlineKB(t)}</div>`;continue;
    }
    // Bullet
    const bm=t.match(/^[-•]\s+(.+)/);
    if(bm){html+=`<div style="display:flex;gap:7px;margin:2px 0;font-size:13px;color:#8b949e"><span style="flex-shrink:0;color:#3d444d">›</span><span>${inlineKB(bm[1])}</span></div>`;continue;}
    // Numbered step with bold title
    const nm=t.match(/^(\d+)\.\s+\*\*(.+?)\*\*:?\s*(.*)/);
    if(nm){html+=`<div style="display:flex;gap:8px;margin:3px 0;font-size:13px"><span style="color:#0a84ff;font-weight:600;flex-shrink:0">${nm[1]}.</span><span><b style="color:#e6edf3">${inlineKB(nm[2])}</b>${nm[3]?': '+inlineKB(nm[3]):''}</span></div>`;continue;}
    // Numbered step plain
    const nm2=t.match(/^(\d+)\.\s+(.+)/);
    if(nm2){html+=`<div style="display:flex;gap:8px;margin:3px 0;font-size:13px"><span style="color:#0a84ff;font-weight:600;flex-shrink:0">${nm2[1]}.</span><span>${inlineKB(nm2[2])}</span></div>`;continue;}
    // Regular paragraph
    html+=`<div style="margin-bottom:4px;font-size:13.5px;line-height:1.6">${inlineKB(t)}</div>`;
  }
  return html;
}

function buildStepsEl(data){
  const wrap=document.createElement('div');
  const intro=document.createElement('div');intro.className='bubble';intro.innerHTML=data.intro;wrap.appendChild(intro);
  const card=document.createElement('div');card.className='steps-card';
  data.steps.forEach((s,i)=>{
    const row=document.createElement('div');row.className='step-row';
    row.innerHTML=`<div class="snum">${i+1}</div><div class="stxt"><strong>${inlineKB(s.t)}</strong><span>${inlineKB(s.d)}</span></div>`;
    card.appendChild(row);
  });
  wrap.appendChild(card);
  if(data.tip){const tip=document.createElement('div');tip.className='tip';tip.innerHTML=`💡 ${inlineKB(data.tip)}`;wrap.appendChild(tip);}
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
  const av=document.createElement('div');av.className='av';av.textContent='AI';
  const body=document.createElement('div');body.className='mbody';
  if(typeof content==='string'){const bub=document.createElement('div');bub.className='bubble';bub.innerHTML=content;body.appendChild(bub);}
  else body.appendChild(content);
  if(chips) body.appendChild(buildChips(chips));
  w.appendChild(av);w.appendChild(body);msgsEl.appendChild(w);scrollBottom();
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
    } else if(r.type==='topics') {
      showTopicBrowser();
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

// ── Topic Browser ─────────────────────────────────────────────
const TOPICS = [
  { cat:'⚙️ Setup & Configuration', items:[
    ['5-step setup process','Explain the 5 steps required before flights appear in AVL'],
    ['Create a destination','How do I create a new destination?'],
    ['Destination advanced fields','Explain all destination fields including PNL ADL and GDS connection'],
    ['Father/Child destinations','What is the father child destination logic?'],
    ['Service Load','What is a Service Load?'],
    ['Create a class','How do I create a class?'],
    ['All class fields','Explain all the fields in the class screen'],
    ['Create a fare','How do I create a fare?'],
    ['All fare fields','Explain all the fare fields'],
    ['Fare types OW RT','Explain the 3 fare types in AeroCRS'],
    ['Create a flight series','How do I create a flight series?'],
    ['Brandings Fare families','What are brandings and fare families?'],
    ['Yield management','How does yield management work in AeroCRS?'],
  ]},
  { cat:'📋 Bookings & PNR', items:[
    ['Book a flight step by step','Walk me through booking a one-way flight step by step'],
    ['Roundtrip booking','How do I book a roundtrip flight?'],
    ['PNR explained','What is a PNR?'],
    ['HN status','What is HN status and how do I fix it?'],
    ['Split a PNR','How do I split a PNR?'],
    ['Cannot split fix','Why cant I split a booking?'],
    ['Cancel and refund','How do I cancel a booking and issue a refund?'],
    ['Make an amendment','How do I amend a booking?'],
    ['Name change rules','How do name changes and similarity level work?'],
    ['Book an infant','How do I book an infant on a flight?'],
    ['PNR locking','What is PNR locking?'],
    ['Open Service','What is Open Service in a PNR?'],
  ]},
  { cat:'💰 Fares & Pricing', items:[
    ['Fare types explained','Explain the difference between OW OW/RT combination and RT fare types'],
    ['Baggage allowance levels','Explain the 3 levels of baggage allowance'],
    ['Yield management','How does yield management work?'],
    ['Mass fare update Excel','How do I update fares in bulk using Excel?'],
    ['Free Pricing permission','What is Free Pricing and how does it work?'],
    ['Payment options','What payment options are available?'],
    ['Financial overrides','Explain overpayment max deposit limit and pay at check-in'],
  ]},
  { cat:'🔧 System & Permissions', items:[
    ['Override hierarchy','What overrides what in AeroCRS? Explain the override logic'],
    ['User permissions','Explain user permissions and the 4-checkbox logic'],
    ['PTL vs TTL full guide','Explain PTL and TTL in detail including agency strategy and validity override'],
    ['Two-factor authentication','How do I set up 2FA for a user?'],
    ['Search bar commands','What are all the search bar commands?'],
    ['Database structure','Explain the AeroCRS database structure'],
  ]},
  { cat:'✈️ Operations', items:[
    ['AVL flight not showing','Why is my flight not showing in AVL search?'],
    ['Check-in step by step','How do I do check-in?'],
    ['Check-in sync online vs counter','Explain the check-in synchronization rule'],
    ['PNL ADL setup','Explain PNL and ADL and how to set them up'],
    ['Charter flights','How do charter flights work in AeroCRS?'],
    ['Cargo station limits','How does cargo station restriction work?'],
    ['Dashboard','What does the dashboard show?'],
  ]},
  { cat:'📊 Reports', items:[
    ['All report types','Explain all the report types in AeroCRS'],
    ['Schedule a report','How do I schedule an automated report?'],
    ['Cashier report','What is the cashier report?'],
    ['Route summary report','What does the route summary report show?'],
    ['Class availability report','What is the class availability report?'],
  ]},
];

function showTopicBrowser(){
  const w=document.createElement('div');w.className='msg bot';
  const av=document.createElement('div');av.className='av';av.textContent='AI';
  const body=document.createElement('div');body.className='mbody';
  const bub=document.createElement('div');bub.className='bubble';
  bub.innerHTML='Browse all topics — tap any to get an instant answer:';
  body.appendChild(bub);
  TOPICS.forEach(({cat,items})=>{
    const lbl=document.createElement('div');
    lbl.style.cssText='font-size:10.5px;font-weight:600;color:#6e7681;text-transform:uppercase;letter-spacing:.08em;margin:11px 0 5px;';
    lbl.textContent=cat;
    body.appendChild(lbl);
    const row=document.createElement('div');row.className='chips';row.style.marginTop='0';
    items.forEach(([label,q])=>{
      const c=document.createElement('div');c.className='chip';c.textContent=label;
      c.onclick=()=>send(q);row.appendChild(c);
    });
    body.appendChild(row);
  });
  const back=document.createElement('div');back.className='chips';back.style.marginTop='10px';
  const bc=document.createElement('div');bc.className='chip';
  bc.style.cssText='color:#0a84ff;border-color:#0a84ff55;';
  bc.textContent='← Back to home';bc.onclick=()=>send('hi');
  back.appendChild(bc);body.appendChild(back);
  w.appendChild(av);w.appendChild(body);msgsEl.appendChild(w);scrollBottom();
}

function showWelcome(){
  const w=document.createElement('div');w.className='msg bot';
  const av=document.createElement('div');av.className='av';av.textContent='AI';
  const body=document.createElement('div');body.className='mbody';
  const bub=document.createElement('div');bub.className='bubble';
  bub.innerHTML="Hi! I'm <b>Tiny Isaac</b> 👋<br><br>I know AeroCRS GO7 inside out. Ask me anything, use the shortcuts, or browse all topics.";
  body.appendChild(bub);
  const browseBtn=document.createElement('div');
  browseBtn.style.cssText='margin:9px 0 6px;padding:9px 14px;background:#0a84ff;color:#fff;border-radius:8px;font-size:13px;font-weight:500;cursor:pointer;text-align:center;';
  browseBtn.textContent='🗂  Browse all topics';
  browseBtn.onclick=()=>showTopicBrowser();
  body.appendChild(browseBtn);
  body.appendChild(buildChips([
    ['✈ Create destination','How do I create a new destination?'],
    ['🏷 Create class','How do I create a class?'],
    ['💰 Create fare','How do I create a fare?'],
    ['⚡ Create flight','How do I create a flight series?'],
    ['📋 One-way booking','How do I book a one-way flight?'],
    ['🔄 Roundtrip','How do I book a roundtrip?'],
    ['✂ Split PNR','How do I split a PNR?'],
    ['✕ Cancel & refund','How do I cancel and refund?'],
    ['🔍 AVL not showing','Why is my flight not showing in AVL?'],
    ['⚙️ Override logic','What overrides what in AeroCRS?'],
    ['🔑 Permissions','Explain user permissions and the 4-checkbox logic'],
    ['📊 Reports','Explain all the report types'],
  ]));
  w.appendChild(av);w.appendChild(body);msgsEl.appendChild(w);scrollBottom();
}

showWelcome();