# Embassy Lodge website

A portable static website. No build, server, subscriptions or API keys required.

## Preview on your computer

Extract this ZIP, then open `index.html` in Chrome. Keep `assets`, `styles.css` and `app.js` beside it. Analytics should be tested on the live HTTPS site, not a local file.

## Publish with GitHub Pages

1. Create or open your GitHub repository (a public repository supports Pages on GitHub Free).
2. Choose **Add file → Upload files**. Upload the extracted CONTENTS, not the ZIP or its outer folder. `index.html` must appear directly at the repository root, alongside `assets`, `app.js`, `styles.css` and `privacy.html`. Alternatively copy these files into your GitHub Desktop repository, commit and push.
3. Go to **Settings → Pages**.
4. Under Source choose **Deploy from a branch**, then **main** and **/(root)**. Save.
5. Open the published URL displayed there once deployment finishes.

Official guide: https://docs.github.com/en/pages/getting-started-with-github-pages/configuring-a-publishing-source-for-your-github-pages-site

All asset links are relative, so this works under a repository URL and a custom domain. There is no dependency on ChatGPT hosting. A `.nojekyll` file is included; include it when copying with GitHub Desktop.

## Google Analytics

GA4 ID `G-K84HNTXJLX` is configured in `app.js`. It loads after a visitor allows analytics; declining keeps the tag unloaded. Visitors can change their choice from the footer. Ad personalisation and Google signals are disabled. No enquiry details are sent as custom event parameters.

Tracked custom events:
- `whatsapp_click`: WhatsApp is opened (placements: `header`, `mobile`, `rates`, `footer`)
- `call_click`: a phone link is clicked
- `directions_open`: a destination is chosen in the "How far is your destination?" tool (placement `route`)
- `places_open`: the folded "Popular places to visit" list is opened
- `directions_click`: a Maps link is clicked (`mobile` = Maps button in the bottom bar, `route` = Get directions from the tool)
- `booking_platform_click`: Booking.com is opened
- `reviews_click`: the Google listing is opened from the review explanation
- `social_click`: Instagram is opened
- `email_click`: the email link is clicked
- `explore_click`: the Islamabad, Out & About city guide is opened (placement `location` = the card in the location section)
- `gallery_open`: a gallery image is opened

To judge the directions experiment, compare `directions_open` and `directions_click` (placement `route`) with total visits.

Each has a `placement` parameter. A click is NOT a sent message, answered call or confirmed booking. Reception must record confirmed stays and their source.

After publishing:
1. Open the live site and allow analytics.
2. In your Analytics account, open this property's Realtime report. Check for your visit and a `call_click` or `directions_click` event (you do not need to complete a call).
3. Confirm that this property's Web data stream URL is your final website URL.
4. Optionally mark `whatsapp_click` and `call_click` as key events in Analytics, understanding these measure enquiry intent only. Create a custom dimension for `placement` if you want it in standard reports.
5. Keep Enhanced Measurement form interactions disabled: the custom event covers enquiries without collecting form inputs. Review other data-stream settings before launching ads.

A final live Analytics ingestion check has NOT been performed because the site is not yet hosted. Ad blockers and consent choices reduce measured traffic.

Campaign URL example: append `?utm_source=google&utm_medium=cpc&utm_campaign=f6_launch&utm_content=family` to your actual site URL. Use non-personal, letter/number/underscore/hyphen campaign labels. These standard parameters are preserved for Analytics attribution. The WhatsApp message contains `EL-WEB` as a consistent website reference. It does not carry a separate campaign code.

## Booking requests (`book.html`)

Guests choose a room type, check-in date, nights, guests and rooms, and leave a name and phone number. Nothing is booked or charged.

- Requests go to the hotel's own Google Apps Script (`tools/booking-apps-script.gs`), which emails `embassylodge786@gmail.com` and adds a row to a "Requests" Google Sheet (with a Status column for reception). No third-party form service is used.
- **Until** the web app URL is pasted into `FORM_ENDPOINT` in `book.js`, the main button sends the request on WhatsApp instead.
- Setup: create a Google Sheet in the hotel account → Extensions → Apps Script → paste the script → Deploy → New deployment → Web app, Execute as **Me**, Who has access **Anyone** → authorise → copy the URL ending `/exec` into `FORM_ENDPOINT`. After editing the script, use Deploy → Manage deployments → edit → New version so the URL stays the same.
- Room types, room counts, guest limits and photos: `ROOMS` in `prices.js`. Prices: the `// PRICES` block in the same file (shared with the home page).
- Events (no personal data): `book_open`, `booking_request_sent`, `booking_request_failed`, `booking_whatsapp`.

## Update content

- Copy, prices, FAQs, contact links: `index.html`.
- Prices and room types: `prices.js`. Gallery and Analytics ID: `app.js`. Booking form: `book.js`.
- Colours, spacing, responsive layout: `styles.css`.
- Privacy wording: `privacy.html`.
- Photographs: `assets/park-road/` (18 WebP images of the Park Road property, taken from the Embassy Lodge profile PDF until new photos are supplied). Earlier premises are kept for the record and not used on the site: `assets/g6/` (House 90-A, G-6/3) and `assets/house-22-f6-3/` (House 22, Street 4, F-6/3).
- `history/g6-site/`: a copy of the G-6/3 website (HTML, CSS, JS) as it was before the move back to Park Road.

Prices are set by the values at the `// PRICES` comment in `prices.js` (base rate, extra guest, tax, rounding), used by both the home page and the booking page. The figures typed in `index.html` are fallbacks for visitors without JavaScript, so update those too. One guest is 10,500 × 1.2075 (15% GST, then 5% bed tax) rounded to the nearest 100 = PKR 12,700; each additional guest (including on a mattress) is 1,500 × 1.2075 rounded = PKR 1,800; multiplied by nights. Several rooms: each room’s first guest at the base rate. No discounts are published: the site rate is the ceiling and reception can quote better rates when they call back.

## Content notes

- Address, phone, prices, tax, amenities, breakfast, check-in/out and room arrangements are based on your confirmations.
- No invented reviews, ratings, availability claims or travel times.
- Google reviews include previous premises/marquee; this is explained in the FAQ.
- Payment/deposit/cancellation terms are left for reception to confirm.
- Facebook was omitted because no confirmed Facebook URL was supplied.
- The gallery includes representative room variations; exact rooms are confirmed before booking.
- Add a real breakfast photo when available.
- Once a final domain is known, add absolute canonical/Open Graph image URLs and a sitemap. None are guessed in this package.

## Validation

JavaScript syntax checked; local asset and anchor references checked. Desktop browser preview used to verify price updates (two nights, two adults, two mattresses = PKR 31,050) and expanding to 20 photos. CSS includes mobile breakpoints, accessible focus styles and reduced-motion support. Test the final hosted page on your own phone before starting the ad campaign.

## Urdu draft (`ur.html`)

An Urdu version of the home page for review, right-to-left in Noto Nastaliq Urdu (Google Fonts). It is **not linked** from the English site and carries `noindex` until it is approved. Prices, phone numbers and dates use English digits. Shared styles are in the "Urdu page" block of `styles.css`; the few words written by `app.js` (gallery button, photo captions) switch to Urdu when `<html lang="ur">`. The booking page and privacy page are still English only. To launch: remove the `noindex` meta tag and add an "اردو" link to the header of `index.html`.
