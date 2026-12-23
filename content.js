/*
  everything in the book lives in this file.
  edit the text, swap in your photos, add or remove pages. the book rebuilds itself.

  page types
  ----------
  chapter  { type: "chapter", title, note }
  entry    { type: "entry", date, title, place, photos: [...], text, margin }
  photo    { type: "photo", src, caption, alt, date, title }
  letter   { type: "letter", title, text, sign }

  photos can be a plain path ("photos/beach.jpg") or { src, caption, alt }.
  an entry shows up to 3 photos. put the files in the photos/ folder.
  a photo that can't be found shows its file name, so you know what to add.

  text: a blank line starts a new paragraph.
  anything with a title shows up in the contents page.
*/

window.BOOK = {
  title: "things we did",
  subtitle: "a book for jeniffer",
  year: "2026",

  dedication: "for jeniffer,\nwho got me reading again.",
  signature: "alastaire",

  pages: [
    { type: "chapter", title: "summer", note: "how it started" },

    {
      type: "entry",
      date: "july",
      title: "the day win introduced us",
      place: "boston",
      photos: [{ src: "photos/the-day-we-met.jpg", caption: "day one" }],
      text:
        "this is where the story goes. write it the way you'd tell it to her out loud: where you were, the first thing she said, the part you still think about.\n\n" +
        "with one photo, a page holds about this much. if it runs longer it scrolls, or split it into two entries.",
    },

    {
      type: "photo",
      src: "photos/favorite-photo.jpg",
      alt: "",
      caption: "a full page for one photo",
    },

    { type: "chapter", title: "fall", note: "when the music got loud" },

    {
      type: "entry",
      date: "",
      title: "a night out",
      photos: [
        { src: "photos/night-out-1.jpg", caption: "caption here" },
        { src: "photos/night-out-2.jpg", caption: "and here" },
      ],
      text: "two photos sit side by side like this. write about the night: what was playing, the crowd, what she said on the way out.",
      margin: "margin notes look like this",
    },

    {
      type: "photo",
      src: "photos/another-photo.jpg",
      alt: "",
      caption: "",
    },

    {
      type: "entry",
      date: "",
      title: "the book you told me to read",
      text:
        "an entry with no photos has room for a longer story. this one could be about the book you started because of her, where you read it, and what you told her after.\n\n" +
        "the type is set like a real book on purpose, so it reads like one. keep it in your own voice though. lowercase is fine, it's yours.",
    },

    { type: "chapter", title: "winter", note: "now" },

    {
      type: "letter",
      title: "a letter",
      text:
        "dear jeniffer,\n\n" +
        "the last page is a letter. write it in your own voice, like a long text you actually mean.\n\n" +
        "it's on lined paper in handwriting, and it scrolls if it runs long.",
      sign: "alastaire",
    },
  ],

  ending: "to be continued",
  endNote: "december 2026",
};
