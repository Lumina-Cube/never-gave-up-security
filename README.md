# Never Gave Up Security

Five plain HTML pages with one stylesheet (`styles.css`) and one script (`script.js`). There is no build step, so edit the pages directly.

- The header, menu and footer are repeated in all five pages.
- After changing `styles.css` or `script.js`, change the `?v=` value in every page so browsers fetch the new file.
- The enquiry form needs no server. It opens WhatsApp or the visitor's email app with the message filled in.
- The accreditation section in `about.html` is hidden until the PSIRA and B-BBEE renewals are confirmed. Remove `hidden` to show it.
