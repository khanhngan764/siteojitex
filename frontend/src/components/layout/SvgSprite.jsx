/**
 * Inline SVG icon sprite. Icons are referenced everywhere as
 * `<svg className="icon"><use href="#i-name" /></svg>`.
 */
export function SvgSprite() {
  return (
    <svg className="svg-sprite" aria-hidden="true" focusable="false" width="0" height="0">
      <symbol id="i-arrow" viewBox="0 0 24 24"><path d="M4 12h15M13 6l6 6-6 6" /></symbol>
      <symbol id="i-arrow-up-right" viewBox="0 0 24 24"><path d="M7 17 17 7M8 7h9v9" /></symbol>
      <symbol id="i-arrow-up" viewBox="0 0 24 24"><path d="M12 19V5M6 11l6-6 6 6" /></symbol>
      <symbol id="i-chevron-down" viewBox="0 0 24 24"><path d="m6 9 6 6 6-6" /></symbol>
      <symbol id="i-chevron-up" viewBox="0 0 24 24"><path d="m6 15 6-6 6 6" /></symbol>
      <symbol id="i-chevron-left" viewBox="0 0 24 24"><path d="m14.5 6-6 6 6 6" /></symbol>
      <symbol id="i-chevron-right" viewBox="0 0 24 24"><path d="m9.5 6 6 6-6 6" /></symbol>
      <symbol id="i-camera" viewBox="0 0 24 24"><path d="M4 7.5h3l1.2-2h7.6L17 7.5h3a1.5 1.5 0 0 1 1.5 1.5v8.5A1.5 1.5 0 0 1 20 19H4a1.5 1.5 0 0 1-1.5-1.5V9A1.5 1.5 0 0 1 4 7.5Z" /><circle cx="12" cy="13" r="3.4" /></symbol>
      <symbol id="i-pause" viewBox="0 0 24 24"><path d="M8.5 5.5v13M15.5 5.5v13" /></symbol>
      <symbol id="i-play" viewBox="0 0 24 24"><path d="M8 5.2v13.6L18.8 12 8 5.2Z" fill="currentColor" stroke="none" /></symbol>
      <symbol id="i-close" viewBox="0 0 24 24"><path d="M6 6l12 12M18 6 6 18" /></symbol>
      <symbol id="i-expand" viewBox="0 0 24 24"><path d="M9 4H4v5M15 4h5v5M15 20h5v-5M9 20H4v-5" /></symbol>
      <symbol id="i-menu" viewBox="0 0 24 24"><path d="M4 7h16M4 12h16M4 17h16" /></symbol>
      <symbol id="i-leaf" viewBox="0 0 24 24"><path d="M20.5 3.5c-8.6-.6-15 2.8-15.7 9.5-.2 2.1.4 4.1 1.6 5.5C8 16 11 12.8 15.4 10.2c-3.4 3.4-6.2 6.8-7.4 10.3 1.2.7 2.7 1 4.3.9 6.4-.6 9.2-7 8.2-17.9Z" /><path d="M4.5 20.5c1.2-2.8 3.4-5.7 6.5-8.4" /></symbol>
      <symbol id="i-factory" viewBox="0 0 24 24"><path d="M3 21V10l6 3.5V10l6 3.5V6h6v15H3Z" /><path d="M7 17h2M12 17h2M17 17h2M18 3v3" /></symbol>
      <symbol id="i-globe" viewBox="0 0 24 24"><circle cx="12" cy="12" r="9" /><path d="M3 12h18M12 3c2.6 2.4 4 5.6 4 9s-1.4 6.6-4 9c-2.6-2.4-4-5.6-4-9s1.4-6.6 4-9Z" /></symbol>
      <symbol id="i-shield" viewBox="0 0 24 24"><path d="M12 3 4.5 6v5.5c0 4.6 3 8 7.5 9.5 4.5-1.5 7.5-4.9 7.5-9.5V6L12 3Z" /><path d="m8.8 12 2.2 2.2 4.3-4.5" /></symbol>
      <symbol id="i-check" viewBox="0 0 24 24"><path d="m5 12.5 4.5 4.5L19 7" /></symbol>
      <symbol id="i-phone" viewBox="0 0 24 24"><path d="M21 16.9v2.6a2 2 0 0 1-2.2 2 19.8 19.8 0 0 1-8.6-3.1 19.4 19.4 0 0 1-6-6A19.8 19.8 0 0 1 1.1 3.7 2 2 0 0 1 3.1 1.5h2.6a2 2 0 0 1 2 1.7c.1 1 .4 1.9.7 2.8a2 2 0 0 1-.5 2.1L6.8 9.2a16 16 0 0 0 6 6l1.1-1.1a2 2 0 0 1 2.1-.5c.9.3 1.8.6 2.8.7a2 2 0 0 1 1.7 2Z" /></symbol>
      <symbol id="i-mail" viewBox="0 0 24 24"><rect x="3" y="5" width="18" height="14" rx="2.5" /><path d="m3.5 7 8.5 6 8.5-6" /></symbol>
      <symbol id="i-pin" viewBox="0 0 24 24"><path d="M20 10.5c0 5.5-8 11-8 11s-8-5.5-8-11a8 8 0 1 1 16 0Z" /><circle cx="12" cy="10.5" r="2.8" /></symbol>
      <symbol id="i-clock" viewBox="0 0 24 24"><circle cx="12" cy="12" r="9" /><path d="M12 7v5l3.2 2" /></symbol>
      <symbol id="i-send" viewBox="0 0 24 24"><path d="M21.5 2.5 10.8 13.2M21.5 2.5l-6.8 19-3.9-8.3-8.3-3.9 19-6.8Z" /></symbol>
      <symbol id="i-lock" viewBox="0 0 24 24"><rect x="4.5" y="10.5" width="15" height="10" rx="2.5" /><path d="M8 10.5V8a4 4 0 0 1 8 0v2.5" /></symbol>
      <symbol id="i-quote" viewBox="0 0 24 24"><path d="M10 11H5.5c0-2.7 1.3-4.5 4-5.5M19.5 11H15c0-2.7 1.3-4.5 4-5.5" /><path d="M10 11v3.2c0 2.9-1.8 4.7-4.5 5.3M19.5 11v3.2c0 2.9-1.8 4.7-4.5 5.3" /></symbol>
      <symbol id="i-recycle" viewBox="0 0 24 24"><path d="m7.5 19-2.8-4.8 3-1.7M16.5 19H10.7v-3.4M4.7 14.2 8 8.5l2.9 1.8M8 8.5l3.2-5.5 2.8 4.8M19 10.2l-3.2 5.5-2.9-1.7M15.8 15.7 19 10.2l2.8 1.7" /></symbol>
      <symbol id="i-box" viewBox="0 0 24 24"><path d="m12 3 8 4.5v9L12 21l-8-4.5v-9L12 3Z" /><path d="m4 7.5 8 4.5 8-4.5M12 12v9M8 5.2l8 4.6" /></symbol>
      <symbol id="i-spark" viewBox="0 0 24 24"><path d="M12 2.5c.7 5.5 3.9 8.7 9.5 9.5-5.6.8-8.8 4-9.5 9.5-.7-5.5-3.9-8.7-9.5-9.5 5.6-.8 8.8-4 9.5-9.5Z" /></symbol>
      <symbol id="i-facebook" viewBox="0 0 24 24"><path d="M14 8.5V6.8c0-.8.5-1.3 1.3-1.3H17V2.6c-.5-.1-1.4-.2-2.4-.2-2.5 0-4.1 1.5-4.1 4.2v1.9H7.8v3.2h2.7v9.6H14v-9.6h2.9l.4-3.2H14Z" /></symbol>
      <symbol id="i-youtube" viewBox="0 0 24 24"><path d="M21.6 7.2a2.5 2.5 0 0 0-1.8-1.8C18.2 5 12 5 12 5s-6.2 0-7.8.4A2.5 2.5 0 0 0 2.4 7.2 26 26 0 0 0 2 12a26 26 0 0 0 .4 4.8 2.5 2.5 0 0 0 1.8 1.8C5.8 19 12 19 12 19s6.2 0 7.8-.4a2.5 2.5 0 0 0 1.8-1.8A26 26 0 0 0 22 12a26 26 0 0 0-.4-4.8ZM10 15.2V8.8l5.5 3.2L10 15.2Z" /></symbol>
      <symbol id="i-linkedin" viewBox="0 0 24 24"><path d="M6.94 8.5H3.56V20h3.38V8.5ZM5.25 3.5a1.98 1.98 0 1 0 0 3.96 1.98 1.98 0 0 0 0-3.96ZM20.44 20h-3.38v-5.6c0-1.34-.02-3.06-1.86-3.06-1.87 0-2.16 1.46-2.16 2.96V20H9.66V8.5h3.25v1.57h.05c.45-.86 1.56-1.76 3.21-1.76 3.43 0 4.06 2.26 4.06 5.2V20h.21Z" /></symbol>
    </svg>
  );
}
