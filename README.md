# nhavy19
SHARED RSVP LIST SETUP (free, about 5 minutes)

1. Go to https://console.firebase.google.com and create a project (turn Google Analytics off).
2. In the left menu: Build > Realtime Database > Create Database. Pick any location, start in TEST MODE.
3. Open the "Rules" tab and replace the rules with:

   {
     "rules": {
       "guests": {
         ".read": true,
         ".write": true,
         "$id": { ".validate": "newData.hasChildren(['name','t']) && newData.child('name').isString() && newData.child('name').val().length <= 40" }
       }
     }
   }

   Click Publish.
4. On the "Data" tab, copy the database URL (looks like https://your-project-default-rtdb.firebaseio.com).
5. Open script.js, paste it into DB_URL near the RSVP section, save.
6. Host the 4 files anywhere (Netlify Drop, GitHub Pages, Vercel) and send the link.

Note: anyone with the link can add names, and the rules above let anyone delete them too.
That's fine for a party. In the site, each guest only sees a Remove button on names they added.
In the Firebase console you can delete any name yourself from the Data tab.
