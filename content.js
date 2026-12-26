/*
  everything in the book lives in this file.
  edit the text, swap in your photos, add or remove pages. the book rebuilds itself.

  page types
  ----------
  chapter  { type: "chapter", title, note }          a season (add unnumbered: true to drop the "chapter one" label)
  section  { type: "section", title, note }          a month inside that season
  entry    { type: "entry", date, title, place, photos: [...], text, margin }
  photo    { type: "photo", src, caption, alt, date, title }
           or several stacked on one page: { type: "photo", items: [ {src, caption, ratio}, ... ] }
  video    { type: "video", src, caption, poster, date, title }
  letter   { type: "letter", title, text, sign }

  photos can be a plain path ("photos/beach.jpg") or { src, caption, alt, ratio }.
  ratio is the photo's shape, like "3/4" for a tall photo. shrink-media.py prints it for you.
  without it, photos are cropped to fit the frame.
  an entry shows up to 4 photos or videos, stacked like a pile of polaroids with the writing wrapped around them. put the files in the photos/ folder.

  videos go anywhere a photo can: just use an .mp4 file ("photos/clip.mp4").
  on the page they play silently on a loop; tapping one opens it with sound.
  keep clips short and small, see the readme for how to shrink them.
  a photo that can't be found shows its file name, so you know what to add.

  stickers: put your sticker images (transparent .png) in the stickers/ folder, then add them to a page:
      stickers: ["stickers/cat.png", "stickers/heart.png"]
  the 1st goes next to the title, the 2nd at the bottom, the 3rd on the corner of the first photo.
  to choose exactly:  { src: "stickers/cat.png", spot: "photo", size: 1.3, tilt: -8 }
  spot is "title", "bottom" or "photo". size 1 is normal. chapters and photo/video pages take one:
      sticker: "stickers/sun.png"

  text: a blank line starts a new paragraph. inside a letter or poem, a single line break stays a line break.
  anything with a title shows up in the contents page.
*/

window.BOOK = {
  title: "things we did",
  subtitle: "a book for jeniffer",
  year: "2026",

  dedication: "for jeniffer,\nfrom your situationship and who put u on to edm :]",
  signature: "alastaire",

  pages: [
    {
      type: "letter",
      title: "before you start",
      text: `Hi Jeniffer,

Yes this book is for you, but it's a little more special than that. I know you're always reminiscing about the past couple months, especially North Coast, so I wanted to put all of it in one place for you to look back on whenever you want.

I wish it was physical but I don't have a printer lol. I think it's cooler this way though.

Writing this was honestly a trip down memory lane. Just seeing how everything progressed is crazy to me. There was way more to us than what's in here, but I wanted to point out the big parts of our friendship.

Take your time with it :]`,
      sign: "alastaire",
    },

    {
      type: "photo",
      src: "photos/memory-shop.gif",
      ratio: 0.338,
      caption: "i ♥ us",
    },

    // ═════════════════════════ FAVORITE PHOTOS OF YOU ═════════════════════════
    { type: "chapter", title: "favorite photos of you", note: "had to start with these :]", unnumbered: true },

    {
      type: "photo",
      src: "photos/2026-11_sleepy.jpg",
      ratio: 1.778,
      caption: "sleepyhead",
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
      text: `Win invited me to Yvonne's and that's where I met you for the first time. We drank, I showed off my ex 26 inch waist lol, and honestly that was kinda it. I didn't think anything of it.

It's crazy to me that this is where it all started. It was just a normal night, and I had no idea I'd be writing about it six months later.`,
      margin: "RIP the waist",
    },

    {
      type: "entry",
      date: "july 4",
      title: "day 2 of all of us",
      place: "f1 arcade → fireworks → ktv",
      photos: [{ src: "photos/f1-arcade.jpg", ratio: 0.833, caption: "team jeniffer vs team al4stur" }, { src: "photos/ktv.mp4", poster: "photos/ktv-poster.jpg", ratio: "9/16", caption: "ktv till 1am" }],
      text: `I wasn't even supposed to come that day, that's the thing. We went to F1 Arcade and then just dilly dallied the whole day. We watched the fireworks and somehow ended up at KTV till 1am.

And at some point you just took my Gentle Monster glasses and walked off with them like they were yours. I was like OH SHIIII lol.

Looking back, I feel like this was the first time I really saw you just being yourself. Loud, a little chaotic, not trying to be anything. Honestly that's still my favorite version of you.`,
      margin: "they were my glasses btw",
    },

    {
      type: "entry",
      date: "july 5",
      title: "meeting the fam",
      place: "lolitas",
      photos: [{ src: "photos/2026-07-05_pool.jpg", ratio: "3/4", caption: "pool with us!" }, { src: "photos/2026-07-05_first-oyster.mp4", poster: "photos/2026-07-05_first-oyster-poster.jpg", ratio: "9/16", caption: "my first oyster ever" }],
      text: `We met the fam, Win's long-time friend group. Obviously at first I was like who are these people lol. I didn't really know anyone or where I fit in.

When we had dinner and drinks with them, I'm really glad you were there, cause you were the only person I knew there (besides Win duh). And yes, I ate my first oyster ever that day lol.

But it's nice to see how it all ended up, especially for you. You made new girl friends that day and I'm really happy you did :]

Lolitas was kinda mid ngl, but I'd go again just to try more things.`,
    },

    {
      type: "entry",
      date: "july 6",
      title: "the last day",
      place: "yume → flight club",
      photos: [{ src: "photos/2026-07-06_snapdragon.jpg", ratio: "9/16", caption: "the snapdragon" }, { src: "photos/2026-07-06_flight-club-darts.jpg", ratio: "9/16", caption: "flight club" }],
      text: `Awww the last day :[ I was working when you randomly texted me asking if I wanted to get dinner with you guys, and obviously I said yes.

We devoured Yume, your first time having it, and then just dilly dallied again. Then Flight Club, and that snapdragon drink was soo good (even though I was only 19... ermmm).

It was supposed to be a last hangout before Win left, but I feel like it was more than that. It kinda brought all of us together and gave us a reason to keep reaching out after he left. If that night didn't happen, I don't know if we'd still be hanging out like this.`,
    },

    {
      type: "entry",
      date: "july 9",
      title: "jonas day",
      place: "kajiken + a movie",
      photos: [{ src: "photos/2026-07-09_movie.jpg", ratio: "3/4", caption: "movie night" }, { src: "photos/2026-07-09_jonas.jpg", ratio: "3/4", caption: "jonas (miss him)" }],
      text: `Kinda surprising that you invited me to dinner and a movie with Jonas (lowkey I miss him). I know my food put-ons haven't been the best. I DID NOT know Kajiken was a chain, I swear. But it ended up being decently okay.

I feel like this was the start of our friendship in a way. Nothing crazy happened, it was just easy being around you.

And yes, thank you for putting me on to Project Hail Mary lol. After that it was mostly us texting back and forth, and I guess getting to know each other more. But yeah, we made it happen!`,
      margin: "it's a CHAIN??",
    },

    {
      type: "entry",
      date: "july 11",
      title: "the beach",
      place: "a very chinese time",
      photos: [{ src: "photos/2026-07-11_beach-night.jpg", ratio: "9/16", caption: "the beach at night" }],
      text: `Heh how did I even end up here. You spontaneously invited me to the beach, and that's where I met Alan for the first time. What a character.

Honestly I'm still lost on why you invited me, especially back then lol. But I'm glad you did :]`,
    },

    {
      type: "entry",
      date: "july 12 – 15",
      title: "kajiken mid. empire mid.",
      photos: [{ src: "photos/2026-07-15_seaport-night.mp4", poster: "photos/2026-07-15_seaport-night-poster.jpg", ratio: "9/16", caption: "seaport at night" }],
      text: `Just us texting blah blah blah.

Kajiken mid. Empire mid. Okay that's my fault for the bad put-ons lol. I don't even remember the food honestly, I just remember being on my phone a lot more than usual.`,
    },

    {
      type: "entry",
      date: "july 16",
      title: "i put u on to edm :P",
      photos: [],
      text: `The day I put you on to EDM :P I had no idea what I was starting.

You also told me about meeting April for the first time and you were so nervous lol, it was funny seeing you crash out a little. And I almost forgot, you were also hanging out with Eunice for the first time at that mala place.

It's kinda crazy to look back on, cause now they're a big part of your year. Everyone starts as a stranger I guess. Including me.`,
      margin: "you're welcome",
    },

    {
      type: "entry",
      date: "july 17",
      title: "the seaport run",
      place: "caleb's → seaport → yours",
      photos: [],
      text: `Somehow you put me on to country, I still don't know how. I was on a 21km run and you just sent me a playlist, so I listened to the whole thing.

Later I ended up at Caleb's to pregame. You guys went to the club and I went home drunk lol. Then you wanted me to pick you up, so I ran all the way to Seaport.

I feel like I'd do that for anyone honestly, I just like having people around. But that night I really wanted to see you. We walked back to yours late at night, and I don't remember everything we talked about, but I remember that walk.`,
    },

    {
      type: "entry",
      date: "weekend of the 18th",
      title: "albany",
      place: "albany",
      photos: [],
      text: `You went to Albany and apparently got DRUNK lol, and we were texting the whole night. I'm still not sure why you were talking to me instead of your friends who were right there.

Not complaining though. I actually think about that a lot, that out of everyone there, you were texting me.`,
    },

    {
      type: "entry",
      date: "july 19 – 30",
      title: "blabbering",
      photos: [],
      text: `More of us texting. Looking back it's kinda embarrassing but also really cute, just us blabbering about nothing for hours.

Somewhere in there I asked you to come to North Coast lol. I acted chill about it but I was not chill about it.

I pulled up a couple times too, but that's cause you missed me. (You did.)`,
    },

    { type: "section", title: "august", note: "the rabbit hole" },

    {
      type: "entry",
      date: "august 1",
      title: "rave-ginity: gone",
      place: "levity",
      photos: [{ src: "photos/2026-08-01_levity.jpg", ratio: "9/16", caption: "levity!!" }],
      text: `LEVITY. Your rave-ginity, gone hehe.

I'm still surprised you actually liked it. I know I keep saying this, but raves are scary to a lot of people, so you genuinely enjoying it made me really happy. It's a different feeling when you share something you love with someone and they end up loving it too.

It's been cool watching you get more into EDM since then. But maybe it was a bad idea taking you, cause now you're in this whole rabbit hole of raves lol.`,
      margin: "no regrets tho",
    },

    {
      type: "photo",
      items: [
        { src: "photos/2026-08-01_levity-first-rave.mp4", poster: "photos/2026-08-01_levity-first-rave-poster.jpg", ratio: "9/16", caption: "ur first rave" },
        { src: "photos/2026-08-01_levity-dancing.mp4", poster: "photos/2026-08-01_levity-dancing-poster.jpg", ratio: "9/16", caption: "you were all in" },
        { src: "photos/2026-08-01_levity-lasers.mp4", poster: "photos/2026-08-01_levity-lasers-poster.jpg", ratio: "9/16", caption: "the lasers tho" },
      ],
    },

    {
      type: "entry",
      date: "august 4",
      title: "mid ass steak",
      photos: [{ src: "photos/2026-08-04_steakhouse.jpg", ratio: "9/16", caption: "the mid steak place" }],
      text: `Somehow ended up hanging with April and Caleb for this mid ass steak lol. The steak was mid but the night was good.`,
    },

    {
      type: "entry",
      date: "august 5 – 16",
      title: "north coast logistics",
      photos: [],
      text: `Just texting and me coming over. I'm pretty sure we only talked about North Coast logistics and how unorganized me and Win are lol.

Nothing crazy happened in those weeks, but I liked them a lot. It was just us looking forward to something together.`,
    },

    {
      type: "entry",
      date: "august 19",
      title: "fuck your monk mode",
      place: "jinjee",
      photos: [{ src: "photos/2026-08-19_jinjee-grill.jpg", ratio: "9/16", caption: "jinjee!!" }, { src: "photos/2026-08-19_jinjee-board.jpg", ratio: "9/16", caption: "you needed it" }],
      text: `You said you were going on monk mode, and I said no lol. So we got Jinjee because you needed it. If you ever go on monk mode again, include me.

I like taking care of people, that's just how I am. But with you it's different in a way. I don't even have to think about it. I just want to take care of you.`,
    },

    {
      type: "entry",
      date: "august 20 → north coast",
      title: "the hype",
      photos: [],
      text: `I remember you complaining about you and your roommates having communication problems, especially with cleaning, which was kinda funny lol.

But mostly it was just us hyping up North Coast and you drinking. Honestly the waiting was half the fun.`,
    },

    // ═════════════════════════ FALL ═════════════════════════
    { type: "chapter", title: "fall", note: "raves, put-ons, and ur birthday" },

    { type: "section", title: "september", note: "NORTH COASTTTT" },

    {
      type: "entry",
      date: "september 3 – 7",
      title: "north coast",
      photos: [{ src: "photos/2026-09_north-coast-hug.jpg", ratio: "3/4", caption: "north coast" }],
      text: `NORTH COAST. A lot happened that week so let me try to recap.

I picked you up from the airport and then we were there. You took every drug known to mankind lol. Molly, shrooms, idk what else. I'll be honest, it kinda worried me, but I know you can handle yourself, and you did.

It's funny cause I went to LEVITY and had such a great time, but it was kinda sad you weren't there. It's okay though :] I think it was best for you to be around everybody than just me.

What I remember most is seeing you with everyone, Win, Eunice, Xiao, all of them. It didn't feel like you were new to the group anymore. You were just part of it. I don't think I've seen you that happy and free before.

I know you miss it a lot. But there's always gonna be a next time. Maybe EDC Orlando with everyone again. I'll probably announce it sometime in 2027, around April or May :]`,
      margin: "next time is coming",
    },

    {
      type: "photo",
      items: [
        { src: "photos/2026-09_north-coast-crew.jpg", ratio: "3/4", caption: "the crew" },
        { src: "photos/2026-09-04_north-coast-stage.mp4", poster: "photos/2026-09-04_north-coast-stage-poster.jpg", ratio: 1.339, caption: "north coast!!" },
      ],
    },

    {
      type: "photo",
      items: [
        { src: "photos/2026-09_north-coast-photobooth.jpg", ratio: "9/16", caption: "coasties at home" },
        { src: "photos/2026-09_north-coast-pizza.jpg", ratio: "3/4", caption: "deep dish in chicago" },
      ],
    },

    {
      type: "letter",
      title: "north coast, a poem",
      text: `north coast

[draft — your poem goes here.
short lines read best,
about this long.

leave a blank line
between stanzas,
like this.]`,
    },

    {
      type: "entry",
      date: "the rest of september",
      title: "copycat",
      photos: [{ src: "photos/2026-09-19_birthday-dinner.jpg", ratio: "3/4", caption: "birthday dinner :]" }, { src: "photos/2026-09-25_night-out.mp4", poster: "photos/2026-09-25_night-out-poster.jpg", ratio: "9/16", caption: "getting lit (jk)" }],
      text: `You got the same Gentle Monsters as me, CAUSE YOU WANNA BE ME SO BAD lol.

We were drinking every weekend cause we were getting lit. Jk, it was really just us hanging out and dilly dallying here and there.

Nothing big happened these weeks, but I feel like these are the days that matter the most in a way. We didn't need a reason to see each other anymore.`,
      margin: "copycat",
    },

    {
      type: "entry",
      date: "september 30",
      title: "mahaniyom",
      place: "mahaniyom",
      photos: [{ src: "photos/2026-09-30_mahaniyom.jpg", ratio: "9/16", caption: "mahaniyom!!" }],
      text: `Mahaniyom put on, finally a good one hehe. I'm glad you liked it.

I think that was the day you told me you like the way I smell. I still don't get it, but I'm not gonna lie, I think about it sometimes lol.

Also I don't think we can go back anytime soon, cause it got Michelin recognized and now it's all booked up :[`,
    },

    { type: "section", title: "october", note: "okay speed run a bit lol" },

    {
      type: "photo",
      src: "photos/2026-10_korean-dinner.jpg",
      ratio: "9/16",
      date: "early october",
      caption: "grilled fish + a million side dishes",
    },

    {
      type: "entry",
      date: "october 9",
      title: "san holo",
      photos: [{ src: "photos/2026-10-09_san-holo.jpg", ratio: "9/16", caption: "san holo" }],
      text: `We met Nalani and Jon for the first time, the couple lol. Not sure if you two ever talked again though.

Then you had to leave early for you know what. I was kinda sad when you left, but it's okay :] meow meow`,
    },

    {
      type: "photo",
      src: "photos/2026-10_memory-shop.jpg",
      ratio: 1.501,
      date: "october",
      caption: "memory shop, newbury st",
    },

    {
      type: "entry",
      date: "october 18",
      title: "a day out",
      place: "cafe luna → the charles",
      photos: [{ src: "photos/2026-10-18_brunch.mp4", poster: "photos/2026-10-18_brunch-poster.jpg", ratio: "9/16", caption: "brunch at cafe luna" }, { src: "photos/2026-10-18_sunny-day.mp4", poster: "photos/2026-10-18_sunny-day-poster.jpg", ratio: "9/16", caption: "head of the charles" }],
      text: `Our day out, just us. I took you to Cafe Luna for brunch, and then we went over to the Charles River for the Head of the Charles.

It was one of those really nice fall days, the sun was out and everyone was by the water. Honestly it was just nice spending the whole day with you, nothing planned, just walking around together.`,
    },

    {
      type: "video",
      src: "photos/2026-10-18_the-lamp.mp4",
      poster: "photos/2026-10-18_the-lamp-poster.jpg",
      ratio: "9/16",
      caption: "what was happening here lol",
    },

    {
      type: "entry",
      date: "october 29",
      title: "john summit",
      photos: [{ src: "photos/2026-10-29_john-summit.jpg", ratio: "9/16", caption: "all the time live!!" }, { src: "photos/2026-10-29_john-summit-2.mp4", poster: "photos/2026-10-29_john-summit-2-poster.jpg", ratio: "9/16", caption: "john summit!!" }],
      text: `JOHN SUMMIT hehe. You finally got to hear ALL THE TIME LIVE!!

Still sorry for being dramatic about a stupid shirt. Looking back it really wasn't a big deal. When I think about that night now, I just think about how happy you were.`,
    },

    {
      type: "video",
      src: "photos/2026-10-29_john-summit-1.mp4",
      poster: "photos/2026-10-29_john-summit-1-poster.jpg",
      ratio: "9/16",
      caption: "from up top",
    },

    { type: "section", title: "november", note: "ur birthday month!" },

    {
      type: "entry",
      date: "november",
      title: "sleepovers",
      photos: [{ src: "photos/2026-11_mirror.jpg", ratio: "9/16", caption: "fit check" }],
      text: `Just us hanging out and me sleeping over here and there.

There's not much to say about these nights, but honestly some of my favorite times with you are the ones where we're not doing anything at all. Those are the moments nobody takes pictures of, so I wanted to write them down.`,
    },

    {
      type: "entry",
      date: "november 13",
      title: "nostalgic food",
      place: "mecha noodle bar",
      photos: [],
      text: `Mecha Noodle Bar, WE FINALLY GOT TO EAT OUR NOSTALGIC FOOD. Obviously yours is from college and mine is from where I'm from lol.

Same food but different memories for both of us. I liked that a lot.`,
    },

    {
      type: "entry",
      date: "november 15",
      title: "the quarter zip",
      place: "aritzia (for emergencies)",
      photos: [{ src: "photos/2026-11-15_access-granted.jpg", ratio: 1.048, caption: "access granted :]" }],
      text: `I gave you your gifts lol, then got my neck SO marked up that I had to go to Aritzia and buy a quarter zip to cover it.

Hehe I miss the marks.`,
      margin: "worth it",
    },

    {
      type: "entry",
      date: "november 20",
      title: "happy birthday!!",
      photos: [],
      text: `HAPPY BIRTHDAY obviously. I couldn't be there cause you were busy and I had a rave, but I was thinking about you.

I know that week you and your ex had some talks too. I'm not gonna make you relive any of it. I just hope you're doing okay.`,
    },

    {
      type: "entry",
      date: "november 25",
      title: "birthday hangout",
      photos: [{ src: "photos/2026-11-25_bear-and-flowers.jpg", ratio: "3/4", caption: "alastaire the bear" }, { src: "photos/2026-11-25_painting.jpg", ratio: "9/16", caption: "painting our cups" }],
      text: `Your birthday hangout hehe. I gave you Alastaire the bear, rawrrr, and we painted our clay shot cups (I still need to see what mine looks like pleaseee). That hangout was really cute, and you were cute.

Then we did the deed that day... ermmm. Moving on lol.`,
      margin: "take care of the bear",
    },

    {
      type: "video",
      src: "photos/2026-11-25_painting-cups.mp4",
      poster: "photos/2026-11-25_painting-cups-poster.jpg",
      ratio: "9/16",
      caption: "focus mode",
    },

    // ═════════════════════════ WINTER ═════════════════════════
    { type: "chapter", title: "winter", note: "the end of the year (for now)" },

    { type: "section", title: "december", note: "our last hangouts of the year :[" },

    {
      type: "entry",
      date: "december 5",
      title: "alleycvt",
      photos: [],
      text: `No pictures from this one cause my phone was messed up, so you'll have to remember it with me.

You were GONE during that Uber ride and it was so funny. And how did we do it 3 times that day. Ermm. Anyways...`,
    },

    {
      type: "entry",
      date: "december 6",
      title: "newport",
      place: "newport",
      photos: [],
      text: `Newport trip!!! I love our one on one time, but I loved this one even more cause it wasn't in Boston.

I really want to do more trips like this, especially once I'm working a 9-5 Monday to Friday so we have the weekends.

Also good put-on with that Japanese restaurant you used to go to during your intern days lol. Way better than mine.`,
    },

    {
      type: "entry",
      date: "december 18",
      title: "ice skating",
      photos: [],
      text: `ICE SKATING!! I had so much fun, and I was surprised I could actually skate without falling that much.

It was our last hangout before the year ended, which is kinda sad. But we're going again when we're back, and this time bring your skates :]`,
      margin: "bring ur skates",
    },

    // ═════════════════════════ THE END OF THE YEAR ═════════════════════════
    { type: "chapter", title: "us", note: "some other things", unnumbered: true },

    {
      type: "letter",
      title: "some other things",
      text: `Yes, we had some arguments and complications between us. But I'm really glad we were always able to talk it out. That honestly means a lot to me, cause it's scary to lose someone close to you, and I don't want that to happen with you.

From my perspective, it was so nice seeing us get so excited about each other in the beginning. Every text, every hangout, everything felt new. Now we're getting really comfortable with each other, and honestly that's kinda scary to me. I feel like when things get comfortable, it's easy to stop trying as hard, and I never want us to get like that.

Yes, I do miss us when we were "friends", before we became a situationship. That part where we were just figuring each other out was really fun. But that phase can't last forever, especially the more we get to know each other.

And I think that's okay. I'd rather know you like this than go back to not knowing you at all.`,
    },

    {
      type: "letter",
      title: "2026, summed up",
      text: `2026, summed up

[draft — your recap goes here.
a few short paragraphs
looking back at the whole year.]`,
      sign: "alastaire",
    },

    {
      type: "letter",
      title: "for 2027, a poem",
      text: `for 2027

[draft — your poem goes here.
short lines read best,
about this long.

leave a blank line
between stanzas,
like this.]`,
    },
  ],

  ending: "to be continued",
  endNote: "see u in 2027 :]",
};
