const EMAIL_SUBJECT = "[touchgrass.fm] i have some feedback";
const ENCODED_EMAIL_SUBJECT = encodeURIComponent(EMAIL_SUBJECT);

export const LINKS = {
  X: "https://x.com/soft_servo",
  SUBSTACK:
    "https://open.substack.com/pub/softservo24/p/touchgrassfm?r=2wsmj&utm_campaign=post&utm_medium=web&showWelcomeOnShare=true",
  EMAIL: `mailto:softservo@proton.me?subject=${ENCODED_EMAIL_SUBJECT}`,
  GMAIL: `https://mail.google.com/mail/?view=cm&to=softservo@proton.me&su=${ENCODED_EMAIL_SUBJECT}`,
};
