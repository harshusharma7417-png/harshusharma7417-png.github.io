# Hemant Sharma portfolio

Static website: plain HTML, CSS and JavaScript. No build step. The learning tracker uses Supabase.

## Folder structure
```
hemant-portfolio/
├── index.html            Public portfolio
├── admin.html            Private learning dashboard (sign-in required)
├── 404.html              Page-not-found screen
├── .nojekyll             Tells GitHub Pages to serve files as they are (hidden file)
├── README.md             This guide
├── css/
│   ├── style.css         Portfolio styles
│   └── admin.css         Dashboard styles
├── js/
│   ├── profile.js        EDIT: photo, email, links, resume, projects
│   ├── config.js         EDIT: Supabase URL and publishable key
│   ├── main.js           Navigation, animations, skills, dialogs, contact form
│   ├── learning.js       Public learning timeline and statistics
│   ├── admin.js          Sign-in, add, edit, delete
│   └── vendor/           supabase-js library and its licence
├── assets/
│   ├── fonts/            Self-hosted fonts and licences
│   ├── images/           Favicon, project drawings, your photo
│   └── resume/           Your resume.pdf
└── database/
    └── schema.sql        Database table and access rules
```

## Step 1. Personalise
1. Open `index.html` in a code editor (VS Code works well) and search for `class="ph"`. Replace each bracketed placeholder **and its** `<span class="ph">` **wrapper** with your own text, or delete the card.
2. In `js/profile.js`, add your email and full `https://` LinkedIn and GitHub links.
3. Add `assets/images/photo.jpg` and `assets/resume/resume.pdf`, then set their paths in `js/profile.js`.
4. For each project, fill in `details` and `link` in `js/profile.js`. To use a screenshot, add it to `assets/images/`, change the matching `<img src>` in `index.html`, and remove the "Sample layout, not real results" line.
5. Remember that a public repository shows your files to everyone. Leave your home address and anything private out of the resume.

File names are case-sensitive on GitHub Pages: `Photo.JPG` and `photo.jpg` are different files.

## Step 2. Preview on your computer
In this folder run `python -m http.server 8000`, then open http://localhost:8000. (Double-clicking `index.html` also shows the page.)

## Step 3. Publish on GitHub Pages
1. Create an account at https://github.com.
2. Select **New repository**. For the address `https://USERNAME.github.io`, name it `USERNAME.github.io`. Any other name, such as `portfolio`, gives `https://USERNAME.github.io/portfolio/`. Choose **Public**.
3. Select **uploading an existing file** (or **Add file > Upload files**). Drag in the *contents* of this folder, including the `css`, `js`, `assets` and `database` folders. `index.html` must be at the top level of the repository.
4. Select **Commit changes**.
5. Open **Settings > Pages**. Under *Build and deployment*, choose **Deploy from a branch**, then branch **main** and folder **/(root)**. Save.
6. Wait a few minutes, refresh that page and open the address it shows.

Using Git instead:
```
git init
git add .
git commit -m "Portfolio website"
git branch -M main
git remote add origin https://github.com/USERNAME/REPOSITORY.git
git push -u origin main
```

## Step 4. Connect the learning tracker
1. Create a project at https://supabase.com.
2. In **SQL Editor**, run all of `database/schema.sql` once.
3. **Authentication > Users > Add user**: your email, a long unique password, auto-confirm on.
4. In SQL Editor run, with your email:
   ```sql
   insert into public.admins (user_id) select id from auth.users where email = 'you@example.com';
   ```
5. In the Authentication sign-in settings, turn off **Allow new users to sign up**.
6. Copy the Project URL and the publishable (or legacy `anon`) key into `js/config.js`, and upload that file again. **Never** use the secret or `service_role` key.
7. Open `your-site-address/admin.html` and sign in.

You can publish without this step. The section then says the learning log is not connected.

## Step 5. Check the live site
- [ ] Every menu link scrolls to its section, on phone and laptop
- [ ] No `[brackets]` are left
- [ ] Photo appears and the resume downloads
- [ ] LinkedIn, GitHub and email open correctly
- [ ] "Send message" opens your email app
- [ ] An entry added in the dashboard appears on the portfolio
- [ ] Signed out, `admin.html` shows only the sign-in form

## Updating and troubleshooting
- Upload changed files with the same names and folders. Allow a few minutes, then hard-refresh (Ctrl+Shift+R or Cmd+Shift+R).
- Page has no styling: the `css` folder was not uploaded, or is nested one level too deep.
- 404 at your address: `index.html` is not at the top level, or Pages is not enabled.
- "Not allowed to manage entries": repeat Step 4.4 with the email you sign in with.
- "Unavailable right now": check the URL and key. Free Supabase projects also pause after about a week of inactivity; resume it in the Supabase dashboard.
- The contact form needs a visitor's email app. To receive messages directly, create a form at a service such as Formspree and set `formEndpoint` in `js/profile.js`.
