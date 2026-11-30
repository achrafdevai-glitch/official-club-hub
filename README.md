# Official Club Hub

# Build a Complete, Fully Functional Official Club Website

I want you to build a complete, production-ready website for our club. This is not just a UI design task. I need a fully working website with real functionality, authentication, database integration, file uploads, and an admin dashboard.

Follow all the requirements below carefully. Do not skip features or replace real functionality with static mockups.

# 1. ATTACHED IMAGES AND BRAND IDENTITY

IMPORTANT: I am providing multiple reference images.

- The FIRST attached image is the official club logo.
- Use this exact logo as an imported image asset throughout the website.
- Never recreate, redraw, or replace the logo.
- Do not convert the logo into a JSON object or use a text-based approximation.
- Extract the brand colors from the original logo and use them consistently throughout the entire website.
- The remaining attached images are visual design references. Study them carefully and use them as inspiration for the website's layout, visual language, sections, components, and overall style.
- Do not ignore the reference images or use a completely unrelated template.
- Use the provided images as inspiration while maintaining a consistent and professional identity.

# 2. WEBSITE LANGUAGE

The entire website must be in ENGLISH.

This includes:
- Navigation
- Buttons
- Forms
- Validation messages
- Notifications
- Dashboard
- Authentication
- Application statuses
- Error messages

# 3. REQUIRED WEBSITE PAGES

Create exactly these main website pages:

1. Home
2. About
3. Our Team
4. Gallery
5. Contact
6. Join Us

Do not add unnecessary main navigation pages.

# 4. HOME PAGE

Create a complete homepage containing:
- A hero section featuring the official club logo and a strong introduction.
- A brief introduction to the club.
- A section introducing the club's six official specialties.
- A section showcasing selected team members.
- A gallery preview.
- A section encouraging visitors to join the club.
- A contact and social media section.
- A professional footer.

All content should be manageable through the admin dashboard.

# 5. ABOUT PAGE

Include:
- Club introduction.
- Club history.
- Vision and mission.
- Goals and values.
- Club achievements.

Make the content editable from the admin dashboard.

# 6. OUR TEAM PAGE

The team must contain ONLY these three categories:

- Executive Board
- Team Leaders
- Members

Do not add any other team categories.

Each member profile should support:
- Profile picture.
- Full name.
- Position or role.
- Specialty.
- Short biography.

The admin must be able to add, edit, and remove team members and assign them to the appropriate category.

# 7. OFFICIAL CLUB SPECIALTIES

The club has exactly SIX official specialties:

1. Software Development
2. CS / Network
3. 3D Design / Digital Marketing
4. Drones / Aerospace
5. Media / Creative Design
6. Events / Communication

IMPORTANT:
- Use these exact specialty names.
- Do not invent additional specialties.
- Use these specialties in the website, membership application form, and admin dashboard.
- Allow administrators to manage the members assigned to each specialty.

# 8. GALLERY PAGE

Build a functional gallery featuring:
- Event photos.
- Workshop photos.
- Club activities.
- Project photos.
- Albums or categories.
- Image preview/lightbox.

Administrators must be able to upload, edit, and delete gallery images.

# 9. CONTACT PAGE

Include:
- Contact form.
- Email address.
- Social media links.
- Club location.
- Contact information.

Contact form submissions must be stored in the database and accessible through the admin dashboard.

# 10. AUTHENTICATION AND ACCOUNT CREATION

This is a very important part of the website.

Users must be able to create an account independently, without waiting for admin approval.

Create a registration page with the following fields:

PERSONAL INFORMATION:
- First Name.
- Last Name.
- Date of Birth.
- Student ID Card Images (upload images of the front and back of the student card).

ACADEMIC INFORMATION:
- University Major.
- Academic Year.

INTERESTS AND PERSONAL INFORMATION:
- Interests / Fields of Interest.
- Short Biography.

Account creation requirements:
- Validate all required fields.
- Validate uploaded files.
- Securely store uploaded documents.
- Create the user's account immediately after successful registration.
- Allow the user to log in immediately.
- Allow the user to log out.
- Include a password reset feature.
- Provide a user profile page where users can view and update permitted information.

Do not require admin approval for account creation.

# 11. JOIN US — MEMBERSHIP APPLICATION

The Join Us page must be separate from account creation.

Only authenticated users can submit a membership application.

The application form must contain exactly these fields:

1. Enrollment Certificate:
   - Required PDF upload.
   - Accept PDF files only.

2. Club Specialties:
   - Display the six official club specialties.
   - Allow users to select a maximum of THREE specialties.
   - Prevent selecting more than three.

3. Experience:
   - A text area where applicants describe their previous experience, skills, and projects.

4. Profile Picture:
   - Required image upload.

IMPORTANT APPLICATION RULES:

- A user must have an account before submitting an application.
- Each user should have only one active membership application.
- Allow administrators to review applications.
- Application statuses must include:
  - Pending
  - Accepted
  - Rejected
- Allow administrators to add internal review notes.
- Users must be able to see their application status from their account.
- Notify users when their application status changes.

Do not automatically accept membership applications.

# 12. USER DASHBOARD

Create a private user dashboard after login.

It should include:
- Personal profile information.
- Account information.
- Application status.
- Submitted application details.
- Ability to view the current application status.
- Notifications.
- Logout.

Keep the dashboard clean, simple, and easy to use.

# 13. ADMIN DASHBOARD

Create a secure admin dashboard accessible only to authorized administrators.

The admin dashboard must provide:

USER MANAGEMENT:
- View registered users.
- Search and filter users.
- View user profile information.
- Manage user accounts.

APPLICATION MANAGEMENT:
- View all membership applications.
- View uploaded enrollment certificates.
- View profile pictures.
- Review selected specialties.
- Read applicant experience.
- Accept or reject applications.
- Add internal review notes.
- Filter applications by status.

TEAM MANAGEMENT:
- Add team members.
- Edit team member information.
- Delete team members.
- Assign team categories and specialties.

CONTENT MANAGEMENT:
- Edit homepage content.
- Edit About page content.
- Manage gallery images.
- Manage contact information.
- Manage social media links.
- Manage club achievements and statistics.

CONTACT MANAGEMENT:
- View submitted contact messages.
- Mark messages as read.
- Delete messages.

DASHBOARD OVERVIEW:
- Total registered users.
- Total membership applications.
- Pending applications.
- Accepted applications.
- Rejected applications.
- Total team members.

IMPORTANT:
- Admin privileges must be managed securely on the backend.
- Never rely on frontend-only role checks.
- Regular users must never access admin functionality.
- Do not expose private student documents publicly.

# 14. DATABASE AND BACKEND

Use Supabase for the backend.

Implement:
- Supabase Authentication.
- PostgreSQL database.
- Supabase Storage for uploaded images and PDF documents.
- Proper database relationships.
- Secure Row Level Security (RLS) policies.

Create appropriate database tables for:
- Profiles.
- User roles.
- Specialties.
- Membership applications.
- Team members.
- Gallery images.
- Contact messages.
- Notifications.
- Website content.

Storage requirements:
- Use separate storage locations or buckets for public gallery images and private student documents.
- Student ID card images and enrollment certificates must be private.
- Use authenticated access and secure signed URLs for authorized document viewing.
- Never expose private documents through public URLs.

IMPORTANT SECURITY REQUIREMENTS:
- Users can only access and edit their own private information.
- Users cannot modify their own roles.
- Only authorized admins can review applications or change application statuses.
- Protect private student documents.
- Apply proper validation to all form submissions and file uploads.
- Never put Supabase service-role keys or other secrets in frontend code.

# 15. DESIGN AND USER EXPERIENCE

Use the attached images as your primary visual references.

Design requirements:
- Modern and professional.
- Clean layouts.
- Consistent spacing and typography.
- Use the official logo's color palette.
- High-quality visual presentation.
- Smooth animations and transitions.
- Interactive components.
- Responsive design for desktop, tablet, and mobile.
- Accessible navigation and forms.
- Consistent buttons, cards, and UI components.

The website must feel like one unified brand, not a collection of unrelated templates.

# 16. TECHNICAL REQUIREMENTS

- Use a modern React + TypeScript architecture.
- Use reusable components.
- Organize the project into clean and maintainable files.
- Use proper routing.
- Implement loading states.
- Implement empty states.
- Implement success and error notifications.
- Add proper form validation.
- Handle authentication states correctly.
- Ensure all buttons and links work.
- Avoid placeholder buttons and fake interactions.
- Do not use mock data as a replacement for required backend functionality.

# 17. FINAL IMPLEMENTATION REQUIREMENTS

I want the complete working website, not just a homepage or visual prototype.

Build all six main pages, authentication, registration, membership applications, user dashboard, admin dashboard, database, and file upload functionality.

Do not skip backend integration.

Do not leave important features as TODO comments.

If Supabase credentials or configuration are missing, clearly identify what needs to be connected and provide the required setup steps. Never pretend that a feature is connected when it is not.

Before considering the project complete:
- Test all navigation links.
- Test account creation and login.
- Test file uploads.
- Test the membership application workflow.
- Test application review and status changes.
- Test admin permissions.
- Test responsive layouts.
- Verify database security policies.

Prioritize completing the entire functional system over adding unnecessary decorative features.

The final result must be a complete, secure, responsive, and maintainable official club website.
الصورة الأخيرة هيا صورة رئيس النادي وهادي هيا خبرته :
متحصل على المرك ال2 وطنيا للبرمجة سنة 2026 مبرمج فول ستاك صاحب مؤسسة نائشة  يعمل فريلانس وعمل معى أكثر من 5 دول فري لانس وصور أعضاء الفريق الأخرى ضع صورا وسوف أستبدلها لاحقا
وأيضا أريد إستيراد الصور أن يكون حقيقي ومن مجلد /public وأيضا أريده أن يكون صورا
وأيضا لا تستهلك كل الوكن وأنجز العمل مبكارا والأن

This project was built with [Lovable](https://lovable.dev).

## Build with Lovable

Continue developing this project in the [Lovable editor](https://lovable.dev/projects/009776aa-741f-4186-bb3b-129ac530492c).

- **Ship faster**: describe what you want to build and Lovable handles the code.
- **Stay in sync**: every change made in Lovable is committed straight to this repository.
- **Full ownership**: this code is yours. Push to `main` on GitHub and your changes sync back into Lovable, ready for your next prompt.

## Development

Prefer working locally? You need Node.js and npm — [install with nvm](https://github.com/nvm-sh/nvm#installing-and-updating).

```sh
git clone <this-repository-url>
cd <repository-name>
npm i
npm run dev
```
