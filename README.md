# Ritesh Prasad | Full-Stack Developer

My portfolio showcases three full-stack projects, my technical skills, my education, hackathon participation and ways to reach me.

The home page links to the [downloadable résumé](assets/Ritesh-Prasad-Resume.pdf). To update it, replace this PDF with a new export using the same filename. The editable Word document stays outside the website.

- [SkillBridge](https://github.com/ritesh691/SkillBridge) helps students build a skills profile and explore internships and jobs. [Run locally](https://github.com/ritesh691/SkillBridge#run-locally). The illustration comes from [the project artwork](https://github.com/ritesh691/SkillBridge/blob/HEAD/public/bridge.svg).

- [TwitterC](https://github.com/ritesh691/Twitter-clone) shares an Express backend across the web and Android apps. [Open the demo](https://twitter-clone-weld-beta.vercel.app/).
- [Appointment Scheduler](https://github.com/ritesh691/Booking-Appointment-Website) lets patients find time slots and manage visits.

## Explore

The header music button uses `assets/audio/ishq-jalakar.mp3`. The page requests playback at 25% volume when opened. If the browser blocks autoplay, a click, tap, Enter or Space can start playback. The header button pauses or resumes the track. It stays hidden if the file is unavailable.

All three projects appear together, with direct links to the code and setup instructions or demo. Select a preview, title or Project notes for more detail. Inside the dialog, use the Left and Right arrow keys to switch projects and Escape to close.

Each skill has an icon beside its name. On first view the icons drop into an envelope sealed with the RP monogram. Use **Replay animation** or pick a skills category to see the matching icons fall again. Reduced motion keeps the envelope closed and disables replay and cursor effects. The theme switch remembers your preference on this device. The introduction, gallery and section transitions, pointer ring and subtle portrait motion respect your reduced-motion setting.

## AI Summit 2026 Expo

The visitor gallery follows Hackathon Experience. Eleven photos move in one continuous row, starting with the flags portrait. The gallery starts paused for visitors who prefer reduced motion. The middle control between the arrows pauses or resumes the photos. The arrows work while paused. The gallery pauses off screen, in a hidden tab or while the photo viewer is open. Only the flags, venue and conference stage photos have legible timestamps. Select a photo for the full image and caption, use the arrow keys to browse, and press Escape to close.

## Hackathons & Certifications

Hackathon Experience pairs two photos from a hackathon I participated in. Select either photo for a full-size view, then use the navigation buttons or arrow keys to switch between them. This album is separate from the certificates and the AI Summit visitor gallery.

Both certificates document participation. [Vihaan X](assets/vihaan-x.jpeg) covers the Software Track at IEEE DTU with Team ATRANGI BOYS. [Hackwarts](assets/hackwarts.jpeg) was a hybrid hackathon organized by the Department of Computer Science and Engineering at RKGIT with the GFG Campus Body RKGIT on 7 April 2026.

Choose either image or **View certificate** to open the full-size viewer. Use **Previous** and **Next**, or the arrow keys when the image is fitted. Choose **Zoom in** to inspect details and **Fit image** to return. Escape closes the viewer. Both original files are bundled with the site.

## GitHub contributions

[GitHub activity](https://github.com/ritesh691) defaults to the public profile’s **Last year** calendar. Choose **All time** or a calendar year for a different date range. Hover or tap a square for its date and contribution count. With a square focused, Up and Down move one day, Left and Right move one week, and Home and End go to the first and last date. The two arrow buttons skip to days with contributions.

All months appear in one continuous timeline. Swipe or scroll sideways to see earlier months. On Vercel, `api/contributions.mjs` checks each public GitHub calendar against its own published total and caches successful results for five minutes. GitHub’s rolling and calendar-year views can end on different dates. The page checks on load and every five minutes while visible.

The date range and source appear under the count. **Saved** identifies a dated offline copy. On static hosting or if the function cannot fetch the calendars, the yearly and all-time views can also use the [public feed](https://github-contributions-api.jogruber.de/v4/ritesh691). The intensity scale groups days with 0, 1, 2–3, 4–6 and 7 or more contributions.

## About, experience and contact

In About, the SkillBridge illustration and the TwitterC and Appointment Scheduler screenshots fan out once on entry. Hover or focus a project to bring it forward. Select its title or preview to open the original notes. Reduced motion keeps the arrangement still. The Career goals section describes the kinds of roles I am seeking.

**Email Ritesh** and the displayed email address both use `mailto:`. Visitors compose and send their own messages in their email app. The copy button lets them paste the address into webmail instead. The local editor updates both email links together.

To preview the site, run `python preview.py` with Python 3.10 or later and open [Contact](http://127.0.0.1:8765/#contact). Stop the preview with Ctrl+C. The server only serves portfolio files. Previously saved messages in the separate `Ritesh-Portfolio-Inbox` folder remain private and outside the site.

## Run and edit

Open `index.html` in a browser. The site uses plain HTML, CSS and JavaScript. The images and fonts are bundled locally.

The **Edit portfolio** button appears in the footer only when opening the file directly. Edit the text, email or LinkedIn link, then choose **Download index.html**. Replace the original `index.html` in the project folder with that download, keeping its name exactly `index.html`. Reload to check the result. You can also edit the HTML in a code editor to add projects or change links.

## Publish to GitHub Pages

Review the email and other contact details before publishing. The steps below assume a new public repository named `portfolio` under `ritesh691`.

1. [Create an empty repository](https://github.com/new) called `portfolio`. Leave README, license and .gitignore unchecked.
2. Choose either method below to put the site files on GitHub.
3. In the repository, open **Settings → Pages**. Under **Build and deployment**, choose **Deploy from a branch**, select **main** and **/(root)**, then **Save**. See [GitHub's publishing guide](https://docs.github.com/en/pages/getting-started-with-github-pages/configuring-a-publishing-source-for-your-github-pages-site).
4. When deployment finishes, visit https://ritesh691.github.io/portfolio/ and check the project and contact links.

### Upload through the browser

On the empty repository page, click **uploading an existing file**. Drag in `index.html`, `style.css`, `script.js`, `README.md` and the complete `assets` folder. Choose **Commit changes**. Keep `index.html` at the repository root. Extract any ZIP file before uploading.

### Push with Git

With Git installed, open a terminal in the folder containing `index.html`. For a fresh local folder and empty remote, run the following commands.

```sh
git init -b main
git add index.html style.css script.js README.md assets
git commit -m "Build personal portfolio"
git remote add origin https://github.com/ritesh691/portfolio.git
git push -u origin main
```

For later edits, add the changed files, commit and push again.

## Assets

The [RKGIT campus photograph](https://www.rkgit.edu.in/about/aboutus/images/img1.jpeg) comes from the [institute’s official overview](https://www.rkgit.edu.in/about/aboutus/). It is stored locally as `assets/rkgit-campus.jpg`. The Education section lists the 2024–2028 B.Tech batch in Computer Science and Engineering (CSE). RKGIT lists [Dr. A.P.J. Abdul Kalam Technical University (AKTU), Lucknow](https://www.rkgit.edu.in/about/affiliation/) as its affiliating university. The college, university, batch, branch and location can be changed in the offline editor.

Career goals opens with `assets/career-sketch.png`, an AI-generated pencil drawing based on the main portrait in `assets/portfolio-photo.jpg`. **Show photo** switches to the second photograph in `assets/portfolio-back.jpg`. The crops and portrait shading are set in `style.css`. Both original photos will be public when the site is published.

The TwitterC preview comes from the [project documentation](https://github.com/ritesh691/Twitter-clone/tree/HEAD/docs/twitterc). The scheduling preview shows the [appointment frontend](https://github.com/ritesh691/Booking-Appointment-Website/tree/HEAD/frontend). [DM Sans](https://github.com/google/fonts/tree/main/ofl/dmsans) is distributed under the [SIL Open Font License](assets/OFL.txt).

[Newsreader](https://github.com/google/fonts/tree/main/ofl/newsreader) is bundled under the [SIL Open Font License](assets/Newsreader-OFL.txt). The interlocking R and P monogram is in `assets/mark.svg` and in the page header. The decorative lines are in `assets/contours.svg`. The editor updates all LinkedIn links together. Enter skills separated by commas. Names without a matching icon use a code symbol. The brass pen cursor is in `assets/nib.svg`. The technology symbols, letter and seal are built into the page.
