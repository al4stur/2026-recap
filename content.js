/*
  everything in the book lives in this file.
  edit the text, swap in your photos, add or remove pages. the book rebuilds itself.

  page types
  ----------
  chapter  { type: "chapter", title, note }          a season (add unnumbered: true to drop the "chapter one" label)
  section  { type: "section", title, note }          a month inside that season
  entry    { type: "entry", date, title, place, photos: [...], text, margin }
  photo    { type: "photo", src, caption, alt, date, title }
  video    { type: "video", src, caption, poster, date, title }
  letter   { type: "letter", title, text, sign }

  photos can be a plain path ("photos/beach.jpg") or { src, caption, alt, ratio }.
  ratio is the photo's shape, like "3/4" for a tall photo. shrink-media.py prints it for you.
  without it, photos are cropped to fit the frame.
  an entry shows up to 3 photos. put the files in the photos/ folder.

  videos go anywhere a photo can: just use an .mp4 file ("photos/clip.mp4").
  on the page they play silently on a loop; tapping one opens it with sound.
  keep clips short and small, see the readme for how to shrink them.
  a photo that can't be found shows its file name, so you know what to add.

  text: a blank line starts a new paragraph. inside a letter or poem, a single line break stays a line break.
  anything with a title shows up in the contents page.
*/

window.BOOK = {
  title: "things we did",
  subtitle: "a book for jeniffer",
  year: "2026",

  dedication: "for jeniffer,\nfrom the guy who put u on to edm :P",
  signature: "alastaire",

  pages: [
    {
      type: "letter",
      title: "before you start",
      text: `hi jeniffer,

yes this book is for you, but it's more special than that. i know how you're always reminiscing about the past couple months, especially north coast, so making this was the best thing i could come up with.

wish it was physical but i have no printer lol. i think it's cooler this way though!

also writing this was legit a trip down memory lane. just the progression of us is crazy to me.`,
      sign: "alastaire",
    },

    // ═════════════════════════ SUMMER ═════════════════════════
    { type: "chapter", title: "summer", note: "how it started" },

    { type: "section", title: "july", note: "i wasn't even supposed to be there lol" },

    {
      type: "entry",
      date: "july 3",
      title: "the first time",
      place: "yvonne's",
      photos: [{ src: "photos/yvonnes.jpg", ratio: "3/4", caption: "the drink had a pineapple on it" }],
      text: `win invited me to yvonne's and that's where i met you for the first time. we drank, i exemplified my ex-26 inch waist lolol, and that was kinda it.

crazy to think the whole book starts with a random night that neither of us thought anything of.`,
      margin: "RIP the waist",
    },

    {
      type: "entry",
      date: "july 4",
      title: "day 2 of all of us",
      place: "f1 arcade → fireworks → ktv",
      photos: [{ src: "photos/f1-arcade.jpg", ratio: 0.833, caption: "team jeniffer vs team al4stur" }],
      text: `the thing is i wasn't even supposed to come. we went to f1 arcade and then just dilly dallied the whole day, watched the fireworks, and somehow ended up at ktv till 1am.

and you just walked off with my GENTLE MONSTER GLASSES like they were yours. i was like o shittttt LOLL. should've known right then you were gonna be trouble.`,
      margin: "they were my glasses btw",
    },

    {
      type: "video",
      src: "photos/ktv.mp4",
      poster: "photos/ktv-poster.jpg",
      ratio: "9/16",
      caption: "ktv till 1am",
    },

    {
      type: "entry",
      date: "july 5",
      title: "meeting the fam",
      place: "lolitas",
      photos: [],
      text: `we met win's long-time friend group! obviously i was like who tf are these people lol. but looking back it's really nice to see how it all ended up, especially for you making new girl friends :]

lolitas was acc kinda mid but i'd go again just to try more things lolol`,
    },

    {
      type: "entry",
      date: "july 6",
      title: "the last day",
      place: "yume → flight club",
      photos: [],
      text: `awwww last day :[ i was at work when you randomly reached out asking if i wanted to have dinner with y'all. we devoured that yume (your first time!!) then dilly dallied again, and flight club, hehe, that snapdragon drink was soo good.

but it felt like more than a last-day hangout. it was this little closure that pulled all of us together before win left, and gave us a reason to keep reaching out after. even though i was only 19… ermmm`,
    },

    {
      type: "entry",
      date: "july 9",
      title: "jonas day",
      place: "kajiken + a movie",
      photos: [],
      text: `kinda surprising that you invited me to dinner and a movie with jonas (lowk i miss him). look i know my put-ons have not been it. i DID NOT know kajiken was a fucking chain. but it ended up decently okay…

i feel like this was the start of our friendship in a way. and yes, thank you for putting me on to project hail mary LOLLL. after that it was just us getting to know each other in between me studying and working all the time.`,
      margin: "it's a CHAIN??",
    },

    {
      type: "entry",
      date: "july 11",
      title: "the beach",
      photos: [],
      text: `heh how did i even end up here. this is where i met alan for the first time, what a character. you just spontaneously invited me to the beach and i still don't know why…

acc the more i write this, the more i realize why you invited me to all these things :]`,
    },

    {
      type: "entry",
      date: "july 12 – 15",
      title: "kajiken mid. empire mid.",
      photos: [],
      text: `just us texting blah blah blah.

kajiken mid. empire mid. okay, my fault for the bad put-ons lol. i'm working on it.`,
    },

    {
      type: "entry",
      date: "july 16",
      title: "i put u on to edm :P",
      photos: [],
      text: `the day i put you on to edm :P (look where that got us lol)

you also told me about meeting april for the first time hehe. it was funny seeing you so nervous, lil crash out with u LOLL. and i almost forgot, you were hanging out with eunice for the first time at that mala place too. lowkey a big week for you making friends.`,
      margin: "you're welcome",
    },

    {
      type: "entry",
      date: "july 17",
      title: "the seaport run",
      place: "caleb's → seaport → yours",
      photos: [],
      text: `somehow you put me on to country, idfk how. i was legit on a 21km run and you just sent me a playlist and i mindlessly listened to the whole thing.

then i ended up at caleb's to pregame, y'all went to the club and i went home drunk LMAO. you wanted me to pick you up so i ran all the way to seaport. i'd do that for anyone honestly, but i think i just wanted to be around you. walking back to yours late that night was one of those small moments i still think about.`,
    },

    {
      type: "entry",
      date: "weekend of the 18th",
      title: "albany",
      place: "albany",
      photos: [],
      text: `you went to albany and apparently got DRUNK af LMAOO. we were texting the whole night and i'm still not sure why you didn't just talk to your friends lol.

(i'm not complaining though)`,
    },

    {
      type: "entry",
      date: "july 19 – 30",
      title: "blabbering",
      photos: [],
      text: `LMAOAO more of us texting. it's very cute looking back, just us blabbering about nothing for hours.

somewhere in there i asked you to come to north coast LMAOO and yahh. i pulled up a couple times too, but that's cuz u missed me LOLOL.`,
    },

    // ───────────────────────── august ─────────────────────────
    { type: "section", title: "august", note: "the rabbit hole" },

    {
      type: "entry",
      date: "august 1",
      title: "rave-ginity: gone",
      photos: [],
      text: `LEVITYYYY HEHEHE. i'm still surprised you actually liked it LOLLLL.

i know i'm repeating myself but raves are scary to a lot of people, so you genuinely enjoying it made me really happy. and it's been so cool watching you get into edm since then.

buuut maybe it was a bad idea for you to go, cuz now you're in this whole rabbit hole of raves…`,
      margin: "no regrets tho",
    },

    {
      type: "entry",
      date: "august 4",
      title: "mid ass steak",
      photos: [],
      text: `somehow ended up hanging with april and caleb for this mid ass steak LOL. the company was better than the steak at least.`,
    },

    {
      type: "entry",
      date: "august 5 – 16",
      title: "north coast logistics",
      photos: [],
      text: `just texting and me coming over. pretty sure we talked about north coast logistics the whole time and how me and win are so unorganized lol. you were very patient with us.`,
    },

    {
      type: "entry",
      date: "august 19",
      title: "fuck your monk mode",
      photos: [],
      text: `hehehee. if you ever go on monk mode again, include me. JINJEE BECAUSE YOU NEEDED IT GIRLLL.

no escaping from me ever :] i love taking care of people, but especially you.`,
    },

    {
      type: "entry",
      date: "august 20 → north coast",
      title: "the hype",
      photos: [],
      text: `i remember you complaining about you and your roommates having communication problems, especially with cleaning, which was kinda funny hehe.

but mostly that stretch was just us hyping up north coast (and you drinking lol).`,
    },

    // ═════════════════════════ FALL ═════════════════════════
    { type: "chapter", title: "fall", note: "raves, put-ons, and ur birthday" },

    { type: "section", title: "september", note: "NORTH COASTTTT" },

    {
      type: "entry",
      date: "september 3 – 7",
      title: "north coast",
      photos: [],
      text: `HEHEHEHEHEH. a lot happened that week so let's recap a bit.

picking you up from the airport loll, then north coast. you tried pretty much everything, and lowkey it worried me a little, but i know you can handle yourself :] it was so nice seeing you get along with everyone there, win, eunice, xiao, all of them.

i know you miss it a lot. but there's always going to be a next time. maybe edc orlando, get everyone together again. i'll probably announce it sometime in 2027, april or may-ish, so stay tuned :]`,
      margin: "next time is coming",
    },

    {
      type: "letter",
      title: "north coast, a poem",
      text: `north coast, a poem

airport pickup first,
somehow the calm part.
then win, eunice, xiao,
the whole crew,
a week of bass
in our chests.
you tried a lil bit
of everything
(yes, i was watching).

there are things
from that week
we swore we'd never
bring up.
i'm bringing them up. lol.

but mostly i remember you
not caring who saw,
dancing like boston
would never find out,
just being you,
loud and free.

we'll do it again.
next time, even bigger.`,
    },

    {
      type: "entry",
      date: "the rest of september",
      title: "copycat",
      photos: [],
      text: `you got the same fucking gentle monsters as me, CUZ U WANNA BE MEEE SO BADDD.

us drinking every single weekend cuz WE GETTING LIT. jkjk, it was just us hanging out lol. dilly dallying here and there. nothing big, but those were the days that made us us.`,
      margin: "copycat",
    },

    {
      type: "entry",
      date: "september 30",
      title: "mahaniyom",
      place: "mahaniyom",
      photos: [],
      text: `finally a good put-on hehehe. glad you liked it.

i think that was the day you told me you like the way i smell. i still don't get it, but i'll take it.`,
    },

    // ───────────────────────── october ─────────────────────────
    { type: "section", title: "october", note: "okay speed run a bit lol" },

    {
      type: "entry",
      date: "october 9",
      title: "san holo",
      photos: [],
      text: `we met nalani and jon for the first time, the couple!! LMAOO not sure if you two ever reached out again.

then you had to leave early for yk what… i was kinda sad when you left but it's okay :] meowmeow`,
    },

    {
      type: "entry",
      date: "october 29",
      title: "john summit",
      photos: [],
      text: `hehe JOHN SUMMIT. you finally got to hear all the time LIVEEE!!! LOLOL

and yes, i'm still sorry for being dramatic about a stupid fucking shirt. it's okay lol. the night was still one of my favorites.`,
    },

    // ───────────────────────── november ─────────────────────────
    { type: "section", title: "november", note: "ur birthday month!" },

    {
      type: "entry",
      date: "november",
      title: "sleepovers",
      photos: [],
      text: `just us hanging out and me sleeping over here and there. honestly some of my favorite parts of the year were the ones where we didn't do anything at all.`,
    },

    {
      type: "entry",
      date: "november 13",
      title: "nostalgic food",
      place: "mecha noodle bar",
      photos: [],
      text: `going out to mecha noodle bar. YES WE GOT TO EAT OUR NOSTALGIC FOOD. obviously yours is from college and mine is from back home LMAOO, but it was nostalgic for both of us in our own ways.`,
    },

    {
      type: "entry",
      date: "november 15",
      title: "the quarter zip",
      place: "aritzia (for emergencies)",
      photos: [],
      text: `i gave you your gifts lolol. then got my neck so FUCKING MARKED UP that i had to go to aritzia and buy a quarter zip…

hehe i miss the marks.`,
      margin: "worth it",
    },

    {
      type: "entry",
      date: "november 20",
      title: "happy birthday!!",
      photos: [],
      text: `HAPPY BIRTHDAY OBVIOUSLY. i couldn't be there cuz you were busy and i had a rave, but i was thinking about you.

i know that week also had some heavy talks with your ex. i'm not gonna make you relive any of it, i just want you to know i was in your corner then and i still am.`,
    },

    {
      type: "entry",
      date: "november 25",
      title: "birthday hangout",
      photos: [],
      text: `i gave you alastaire the bear rawrrr. we painted our clay shot cups (i still need to see what mine looks like pleaseee). that hangout was very cute, and you were cute.

then we did the deed that day… ermmm. moving on lol.`,
      margin: "take care of the bear",
    },

    // ═════════════════════════ WINTER ═════════════════════════
    { type: "chapter", title: "winter", note: "the end of the year (for now)" },

    { type: "section", title: "december", note: "our last hangouts of the year :[" },

    {
      type: "entry",
      date: "december 5",
      title: "alleycvt",
      photos: [],
      text: `no pictures from this one cuz my phone was messed up, so you'll have to remember it with me.

you were GONE during that uber ride and it was really funny. and how tf did we do it 3 times that day. ermm. anyways…`,
    },

    {
      type: "entry",
      date: "december 6",
      title: "newport",
      place: "newport",
      photos: [],
      text: `newport trip!!! hehehe. i love our one on one time, but i loved this one because it wasn't in boston. i want to do more of these, especially once i'm working a 9-5, monday to friday, so we have our weekends.

also good put-on with that japanese restaurant you used to go to during your intern days LOL. you're better at this than me.`,
    },

    {
      type: "entry",
      date: "december 18",
      title: "ice skating",
      photos: [],
      text: `ICE SKATINGG!! i really really had a fun time, and i was surprised i could actually skate without falling that much.

we're going again once we're back, and this time bring your skates :] our last hangout before the year ends :[`,
      margin: "bring ur skates",
    },

    // ───────────────────────── the end of the year ─────────────────────────
    { type: "chapter", title: "us", note: "some other things", unnumbered: true },

    {
      type: "letter",
      title: "some other things",
      text: `some other things.

yes, we had arguments and complications. but i'm really glad we were always able to talk it out. that means a lot to me, because it's scary to lose someone close to you and i don't want that to happen with you.

from my perspective, it was so nice seeing us get excited about each other at the beginning. now we're getting so comfortable with each other, which is kind of scary. sometimes i miss when we were "friends," before we became whatever this is.

but that getting-to-know-you phase can't last forever. and i think getting comfortable just means you stuck around.`,
    },

    {
      type: "letter",
      title: "2026, summed up",
      text: `2026, summed up.

july 3 we were strangers at yvonne's. by december we were driving to newport and ice skating like it was normal.

somewhere in between, i put you on to edm and you went way too far down the rabbit hole. you put me on to country somehow, and got me reading again with project hail mary. we had north coast. we had a lot of mid put-ons (mine, sorry) and a few good ones (mahaniyom counts). we argued, we talked it out, we kept showing up.

thank you for this year. for real.`,
      sign: "alastaire",
    },

    {
      type: "letter",
      title: "for 2027, a poem",
      text: `for 2027

we met as strangers
at yvonne's, july 3rd.
now you've got my glasses
(same ones, copycat),
you like how i smell,
apparently,
and there's a bear
with my name.

so here's 2027:
more trips out of boston,
weekends that are ours,
the rink, your skates,
everyone at edc,
fewer mid put-ons,
and when it gets hard,
we keep talking it out.

whatever this is,
i'm glad it's you.`,
    },
  ],

  ending: "to be continued",
  endNote: "see u in 2027 :]",
};
