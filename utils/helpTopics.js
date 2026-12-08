module.exports = [
    {
        title: "Getting started",
        icon: "fa-solid fa-user-plus",
        items: [
            {
                q: "How do I create an account?",
                a: `<p>Click <b>Sign up</b> (on a phone, open the menu first). Choose a username, enter a valid email address and create a strong password. A strong password has:</p>
                    <ul>
                        <li>8 to 64 characters</li>
                        <li>a lowercase letter and an uppercase letter</li>
                        <li>a number</li>
                        <li>a special character such as ! @ # $ %</li>
                    </ul>`,
            },
            {
                q: "I did not get the verification email.",
                a: `<p>Check your spam and promotions folders first, because emails from new senders sometimes land there. The link works for 24 hours. If it is missing or expired, <a href="/resend-verification">request a new link</a>. You can ask for another one after 60 seconds.</p>`,
            },
            {
                q: "Can I log in with my email instead of my username?",
                a: `<p>Yes. On the login page you can type either your username or your email address.</p>`,
            },
            {
                q: "I forgot my password.",
                a: `<p>On the login page, click <b>Forgot password?</b> and enter your email. We will send a reset link that works once and expires after 1 hour. Your new password must follow the same rules as when you signed up.</p>`,
            },
        ],
    },
    {
        title: "Hosting",
        icon: "fa-solid fa-house",
        items: [
            {
                q: "How do I add a listing?",
                a: `<p>Log in with a verified account and click <b>Host on WanderLust</b>. Fill in the title, description, category, photos, location and price, then click <b>Add listing</b>.</p>`,
            },
            {
                q: "How many photos can I add?",
                a: `<p>Every listing needs 1 to 5 photos. You can use JPG, PNG, WebP, AVIF or GIF files up to 5 MB each. The first photo is the cover. When you edit a listing, you can remove photos and add new ones, as long as the total stays between 1 and 5.</p>`,
            },
            {
                q: "How do I edit or delete my listing?",
                a: `<p>Open the profile menu and choose <a href="/mylistings">My listings</a>. Each listing has an Edit and a Delete button. Deleting is permanent: it also removes the listing's photos and reviews.</p>`,
            },
            {
                q: "Why does the map show the wrong place?",
                a: `<p>The map pin is placed from the Location text. Use a clear place name, such as a town or a city, then edit your listing and save it. The pin updates automatically.</p>`,
            },
            {
                q: "Which category should I choose?",
                a: `<p>Pick the category that best describes your stay. <b>Trending</b> cannot be chosen: it fills itself with the listings that have the most favourites and reviews.</p>`,
            },
            {
                q: "Can other people edit my listing?",
                a: `<p>No. Only the person who created a listing can edit or delete it.</p>`,
            },
        ],
    },
    {
        title: "Reviews and favourites",
        icon: "fa-solid fa-heart",
        items: [
            {
                q: "How do I leave a review?",
                a: `<p>Log in, open a listing and scroll to <b>Reviews</b>. Choose a star rating, write a comment and click <b>Submit</b>.</p>`,
            },
            {
                q: "Can I delete my review?",
                a: `<p>Yes. Your own reviews show a Delete button. You cannot delete other people's reviews.</p>`,
            },
            {
                q: "How do I save a listing for later?",
                a: `<p>Click the heart on a listing. Your saved places appear under <a href="/favourites">Favourites</a> in the profile menu. Click the heart again, or use Remove on the Favourites page, to take one out.</p>`,
            },
            {
                q: "What does Trending mean?",
                a: `<p>Trending shows the stays that travelers are saving and reviewing the most.</p>`,
            },
        ],
    },
    {
        title: "Account and settings",
        icon: "fa-solid fa-gear",
        items: [
            {
                q: "How do I switch between dark and light mode?",
                a: `<p>Open the profile menu and choose <b>Dark mode</b> or <b>Light mode</b>. WanderLust remembers your choice on this device. On your first visit, it follows your device's setting.</p>`,
            },
            {
                q: "Can I change my username, email or password?",
                a: `<p>You can change your password with <b>Forgot password?</b> on the login page. Editing your profile inside the app is coming soon.</p>`,
            },
        ],
    },
    {
        title: "About WanderLust",
        icon: "fa-solid fa-circle-info",
        items: [
            {
                q: "What is WanderLust?",
                a: `<p>WanderLust is a travel listing platform where hosts share places and travelers browse, save and review them. It is a growing portfolio project.</p>`,
            },
            {
                q: "Can I book a stay or pay on WanderLust?",
                a: `<p>Not yet. At the moment you can browse, save and review places, but bookings and payments are not available.</p>`,
            },
            {
                q: "How do I report a problem?",
                a: `<p>Email <a href="mailto:wanderlust.support@gmail.com">wanderlust.support@gmail.com</a> or open an issue on <a href="https://github.com/nullSachin/Wanderlust/issues" target="_blank" rel="noopener">GitHub</a>. Tell us what happened and which page you were on.</p>`,
            },
        ],
    },
];