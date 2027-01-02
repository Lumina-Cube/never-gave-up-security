# Never Gave Up Security

Five plain HTML pages with one stylesheet (`styles.css`) and one script (`script.js`). There is no build step, so edit the pages directly.

- The header and phone menu are the same in all five pages, including Home. Their styles are in `header.css` and behaviour in `header.js`. Repeat any change to their links in every page.
- The logo files are `assets/img/ngu-lockup-dark.svg` (for light backgrounds) and `ngu-lockup-light.svg` (for dark backgrounds).
- After changing `styles.css`, `script.js`, `header.css` or `header.js`, change the `?v=` value in every page so browsers fetch the new file.
- The accreditation section in `about.html` is hidden until the PSIRA and B-BBEE renewals are confirmed. Remove `hidden` to show it.
- Gallery photos sit in rows that show each photo whole. When you change one, set `--w` and `--h` on its button to the photo's width and height.
- Open `index.html` with VS Code Live Server to preview.

## Phone number (temporary)

064 531 5353 stands in for the landline, 011 776 9081. Every place the landline was has a comment marked `LANDLINE` holding the original. To bring it back, search the project for `LANDLINE`, put the original back in place of the line below it and delete the comment. On the Contact page and in the footers, the comment goes back where it is, next to the other numbers.

## Enquiry form

Contact Us and Enquire buttons open the form as a pop-up (built in `script.js`). The Contact page has the same form on the page.

**Email is paused: enquiries go by WhatsApp only.** The email code is complete and was tested with the real mailbox on 2 January 2027. To switch it on again:

1. Set `EMAIL_ON` to `true` in `script.js` and in `send.php`.
2. In `contact.html`, search for `EMAIL PAUSED` and put the commented line back in place of the one below it.
3. Check that `to` in `mail/config.php` is the business address.

When it is on, both forms send to `send.php`, which emails the business. Needs PHP 8.1 or newer.

- `mail/config.php` holds the mailbox settings and password. It is private and left out of Git, so upload it to the hosting by hand. `mail/config.example.php` shows what goes in it.
- `mail/template.php` is the design of the email. `mail/PHPMailer` is the library that sends it (version 7.5.3).
- Live Server cannot run PHP. To test sending on this computer, run this in the project folder and open http://localhost:8080:

  ```
  docker run --rm -p 8080:8080 -v "$PWD":/app -w /app php:8.2-cli php -S 0.0.0.0:8080
  ```

- If an enquiry does not send, the reason is in that window, or in the hosting's PHP error log.
- After uploading, check that `/mail/config.php` shows an error page in the browser.

`review/HOME-REVIEW.md` is from an earlier round of the Home page and no longer matches it.
