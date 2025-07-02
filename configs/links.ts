const EMAIL_SUBJECT = "[touchgrass.fm] i have some feedback";
const ENCODED_EMAIL_SUBJECT = encodeURIComponent(EMAIL_SUBJECT);

export const LINKS = {
  X: "https://x.com/soft_servo",
  SUBSTACK: "https://softservo24.substack.com",
  EMAIL: `mailto:softservo@proton.me?subject=${ENCODED_EMAIL_SUBJECT}`,
  GMAIL: `https://mail.google.com/mail/?view=cm&to=softservo@proton.me&su=${ENCODED_EMAIL_SUBJECT}`,
};
