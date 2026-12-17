# Hukut storefront preview

Run `npm ci` and `npm run dev` from the project root. Use `npm run build` to create the production bundle in dist. A static server needs an index.html fallback for nested links.

## Coverage

The December 13, 2026 snapshot includes 68 page routes plus a mobile homepage variant and a 622-entry catalog extracted from public listings. The pages object in public/catalog.json lists each captured layout. The home key maps to / and small supplies the mobile version. Other keys map to / followed by the key.

Captured product layouts include Xiaomi Pad 8, OPPO Find X10 Pro Max, Ultima Pearl Smartwatch, Lenovo Legion 27U-10, Apple MacBook Air M5, Nothing Phone (3), Xiaomi 17 Ultra, OnePlus Nord CE 5, Samsung Galaxy A57 and others. Remaining indexed products use the Product component. Unknown local routes display related search results. External links can open third-party websites.

## Implementation

- src/Template.jsx renders local component trees and handles the rotating banner and horizontal scroll controls.
- src/main.jsx handles navigation, category menu, local search, product fallback and a browser-local cart.
- public/theme.css contains the captured site styles. New Tailwind utilities use the ui- prefix. Images and primary fonts are in public/media.
- scripts/compile.cjs converts captured data from raw into the files in public. Run npm run compile only when rebuilding the snapshot. The capture scripts require Edge and network access.
- With the development server running on port 5173, npm test exercises search and cart actions. npm run routes checks the navigation render on each captured page. Both use Edge.

Prices, stock, recommendations and promotional content are snapshots. Some content can vary by device or session. Filters, configuration, comparison, sign-in, delivery, checkout and other server-backed controls have limited or no behavior. No orders are sent. The preview uses Hukut branding and artwork. Verify permissions before public distribution.
