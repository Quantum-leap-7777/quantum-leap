import type { ArticleContent, TextBlock } from "../ArticleView";

const p = (text: string): TextBlock => ({ kind: "p", text });
const h3 = (text: string): TextBlock => ({ kind: "h3", text });
const ul = (items: string[]): TextBlock => ({ kind: "ul", items });
const ol = (items: string[]): TextBlock => ({ kind: "ol", items });
const good = (text: string): TextBlock => ({
  kind: "callout",
  tone: "good",
  text,
});
const danger = (text: string): TextBlock => ({
  kind: "callout",
  tone: "danger",
  text,
});
const curious = (text: string): TextBlock => ({ kind: "curious", text });
const copyLink: TextBlock = { kind: "copy" };
const printList: TextBlock = { kind: "print" };
const signup: TextBlock = { kind: "signup" };

export const en = {
  meta: {
    siteTitle: "Quantum leap",
    siteDescription:
      "A free, read-only guide that helps you see whether an Ethereum or Base address has shown its public key, and what you can do while you wait for quantum-safe accounts.",
  },
  skip: "Skip to main content",
  banner:
    "We will never ask for your seed phrase or private key, and we never hold your funds.",
  bannerRegion: "Safety promise",
  read: {
    region: "Read aloud",
    play: "Read this to me",
    pause: "Pause",
    resume: "Resume",
    stop: "Stop",
    speed: "Reading speed",
    slower: "Slower",
    normal: "Normal",
    faster: "Faster",
    reading: "Reading",
    paused: "Paused",
    stopped: "Stopped",
    noVoice: "Your device doesn't have a voice for this language yet.",
    noVoiceHint: "Add this language in your device's speech settings, then reload this page.",
    address: "your address",
    curiousLead: "For the curious:",
  },
  review:
    "This translation is being reviewed by native speakers. [Help improve it](https://github.com/Quantum-leap-7777/quantum-leap).",
  reviewRegion: "Translation note",
  brand: {
    name: "Quantum leap",
    phase: "Early version",
  },
  nav: {
    label: "Main navigation",
    check: "Quick check",
    paths: "Choose your path",
    safety: "Safety guide",
    help: "Get help",
    link: "Check a link",
    verify: "Is this really them?",
    guardrails: "AI spending limits",
    field: "Field guide",
    faq: "FAQ",
    qa: "Questions & answers",
    about: "About",
    working: "Who's working on this",
    tobyworld: "Tobyworld",
    share: "Share this guide",
    more: "More",
    menu: "Menu",
  },
  picker: {
    label: "Language",
    button: "Choose language",
    list: "Languages",
    traditional: "Traditional Chinese is planned.",
  },
  intro: {
    label: "A short welcome",
    skip: "Skip",
    back: "Back",
    next: "Next",
    start: "Let’s begin",
    replay: "Watch the intro",
    dots: "Slides",
    progress: "Slide {current} of {total}",
    slides: [
      {
        id: "crypto",
        title: "What is crypto?",
        body: [
          "Crypto is money and records on the internet, not in a bank.",
          "Bitcoin started in 2009. No single company controls it.",
        ],
      },
      {
        id: "coins",
        title: "Ethereum and other coins.",
        body: [
          "Ethereum added apps, and money that can follow rules.",
          "Base is a network built on Ethereum. Many other coins exist too.",
        ],
      },
      {
        id: "chain",
        title: "What a blockchain is for.",
        body: [
          "A blockchain is a shared record, copied on thousands of computers, so nobody can quietly change it.",
          "Your wallet’s secret key proves what is yours. **Never share your recovery words.**",
        ],
      },
      {
        id: "change",
        title: "What is changing.",
        body: [
          "Future quantum computers could one day crack today’s digital locks. NIST published new standards in 2024.",
          "Ethereum and Base are planning upgrades. Exposed does not mean broken, and there is time.",
        ],
      },
      {
        id: "site",
        title: "What this site does.",
        body: [
          "This site is a free, read-only check, with simple steps.",
          "**It never asks for your recovery words or keys, and it never holds money.**",
        ],
      },
    ],
  },
  footer: {
    blurb:
      "A free, read-only guide for people getting ready for post-quantum cryptography on Base and Ethereum. Open source. No wallet connection. No tracking.",
    siteTitle: "This site.",
    sourcesTitle: "Official sources.",
    sourceBase: "Base",
    sourceEthereum: "Ethereum Foundation",
    sourceSafe: "Safe",
    sourceNist: "NIST FIPS 203",
    sourceCode: "Source code",
    legal:
      "Open source under the [MIT license](/license/). This site is not financial, legal, or security advice. **We will never ask for your seed phrase or private key, and we never hold your funds.**",
  },
  license: {
    metaTitle: "MIT license",
    metaDescription:
      "The MIT license for this site's code. The legal text is in English.",
    title: "MIT license.",
    lead: "This is the license for the code of this site. The legal text stays in English, so the words do not change.",
  },
  working: {
    metaTitle: "Who's working on this",
    metaDescription:
      "The 33 founding members of the Base Post-Quantum Working Group. A name on this list is not an endorsement.",
    title: "Who's working on this.",
    lead: "On 17 December 2026, Base introduced a Post-Quantum Working Group of 33 founding members, working to bring post-quantum accounts to the Base ecosystem.",
    announcement: "Read Base's announcement.",
    safety:
      'Being listed here is not an endorsement. No project in this group will ever send you a direct message (a DM), or ask for your recovery words (seed phrase) or private key, for a "migration."',
    listLabel: "Founding members.",
  },
  tobyworld: {
    metaTitle: "Tobyworld",
    metaDescription:
      "Official Tobyworld reference information and links. This page is read-only. Quantum leap never connects a wallet or handles trades.",
    title: "Tobyworld.",
    lead: "This page lists official Tobyworld reference information and links.",
    readOnly:
      "This page is read-only. **Quantum leap never connects a wallet or handles trades.** For Pond AMM trading, follow the official Pond link below.",
    tokenTitle: "$TOBY overview.",
    tokenLead: "$TOBY is the frog of Base.",
    contractNote:
      "**Verify any contract address directly on the official Tobyworld site.**",
    tokenomicsTitle: "Tokenomics.",
    tokenomicsLead: "The total supply is 420,000,000,000,000 $TOBY.",
    allocation: [
      "Airdrop: 70 percent, sent to 1.42 million onchain addresses.",
      "Liquidity pool: 20 percent. The LP tokens were burned. [See the Basescan proof.](https://basescan.org/tx/0xbf757edbef9d49d710930cfb07d99d77067bee0f6d06f69d1dc7c47899b438f3)",
      "Reserve: 10 percent.",
    ],
    ecosystemTitle: "Ecosystem and Pond.",
    ecosystemLead:
      "The Tobyworld ecosystem includes $TOBY, $TABOSHI, $PATIENCE, and Lore Land Deeds.",
    deeds:
      "Lore Land Deeds have a canonical supply of 2,869. That supply is 1,369 from the community forge, which is closed, 1,000 in the treasury, and 500 held as the Pond AMM lifetime reserve.",
    linksTitle: "Verified official links.",
    linksLead:
      "Each link opens in a new tab. Check the address bar before you continue. **Nobody from Quantum leap will ask for your seed phrase or private key.**",
    linkTobyworld: "Tobyworld.",
    linkPond: "Pond AMM.",
    linkFaucet: "Faucet.",
    linkDeeds: "Lore Land Deeds on OpenSea.",
    linkTobyisms: "Tobyisms.",
    linkToadvault: "Toadvault.",
    linkMerch: "Toad Merch.",
    linkX: "X, @Tobyonbase.",
    linkTelegram: "Telegram, Toad Gang.",
  },
  qa: {
    metaTitle: "Questions & answers",
    metaDescription:
      "A calm place for questions about the quantum-safe change. The forum opens in a new tab. No question is too basic.",
    title: "Questions & answers.",
    welcome:
      "People who have done this before, and people who are new, can help each other through the quantum-safe change. No question is too basic.",
    soon: "Opens in a new tab.",
    ask: "Ask the community",
    until:
      "The forum opens on quantum-safe-switch.discourse.group in a new tab. Help stays in public posts, and real helpers never message you first. The [FAQ](/faq/) and [Walk me through it](/paths/walk-me-through/) can help too.",
    promisesTitle: "Our community promises.",
    promisesLead:
      "These house rules stay pinned at the top. They are how we keep this place kind.",
    promises: [
      "Be kind. No question is too basic.",
      "**Real helpers never message you first, and they never ask for your recovery words, seed phrase, or private key.**",
      "**Never share your recovery words with anyone, here or anywhere.**",
      "We only help in public posts, so everyone can check the advice.",
      "Don't click links from strangers. We will never ask you to connect your wallet or send money.",
      "Exposed does not mean broken. Take your time.",
      "If something feels off, report it.",
    ],
    helpersTitle: "How you'll recognize a real helper.",
    helpersBody:
      "Helpers have a visible Official Helper badge, and they are listed on this site. They only reply in public.",
    helperBadge: "Helper",
    officialHelperBadge: "Official Helper",
    helpersNote:
      "Anyone who says they are a helper and is not on this list, or who sends a private message, is not an official helper.",
  },
  share: {
    metaTitle: "Share this guide",
    metaDescription:
      "Make a calm link you can send yourself. An optional first name stays in the browser. Nothing is tracked.",
    title: "Share this guide.",
    lead: "Send this guide to someone you know. You can add a first name or nickname if you want. Copy the link and send it yourself, from your own message.",
    buildTitle: "Make a link.",
    nameLabel: "First name or nickname, if you want.",
    nameExample: "For example, Alex.",
    clear: "Clear",
    pageLabel: "Which page to share.",
    pageHome: "Home",
    pageField: "Field guide",
    pageCommunity: "Community",
    copy: "Copy link",
    copied: "Copied",
    copyFailed: "Copy failed",
    linkLabel: "Your link.",
    privacyTitle: "What stays private.",
    privacy:
      "The #from= part stays in the browser. It is never sent to a server. This site sets no cookies and does not track you.",
    helpersTitle: "A personal forum invite.",
    helpers:
      "Helpers who want their own personal forum invite link, with Discourse invite badges and Official Helper recognition, can create one inside the public Discourse community.",
    helpersLink: "Open the community forum.",
    welcome:
      "Shared with you by {name}. Take your time — this guide is free, private, and read-only.",
    welcomeClose: "Close",
  },
  notFound: {
    title: "Page not found.",
    body: "That page is not here. If someone sent you a link and said it was urgent, treat it like the scams in the [safety guide](/safety/).",
    home: "Back to the quick check.",
  },
  home: {
    eyebrow: "A calm first step.",
    title: "See if a wallet key has been shown. Nothing moves.",
    lead: "Quantum leap is a free guide for people who have never used crypto, and for people who have. It looks at a public address on Ethereum and Base. It does not connect a wallet, and **it never asks for a seed phrase.**",
    stripTitle: "In about 30 seconds.",
    strip: [
      "Paste a public address, or try a sample.",
      "We look up two public facts. Nothing is signed.",
      "You get a plain-language result and a next step.",
    ],
    looksTitle: "What the quick check looks at.",
    looksBody:
      "Only Ethereum and Base. If this address has sent a transaction there, the public key is already visible. A signature, or a send on another network, can show the key too. That is okay. **Exposed does not mean broken.** There is no rush.",
    elsewhere: "Could my key be visible somewhere else?",
    helpLink: "Something went wrong? Get help.",
    videoLink: "Watch a short welcome video.",
    scamLink: "Got a weird link, message, or signing request? Check it.",
    verifyLink: "Is this really them?",
    pathsTitle: "Choose a path.",
    pathsLead:
      "All five are ready to read now. None of them connects a wallet or moves money.",
    scamTitle: "If someone is rushing you.",
    scamBody:
      "**A real upgrade does not need your seed phrase, and it does not happen in a chat window.** Read the [safety guide](/safety/) before you click a link someone sent you.",
    closing:
      "Big changes feel a lot smaller when we take them together. Whether you're just peeking in, learning one step, helping a friend, or building something useful for the future, there's a place for you here. Go at your own speed — we're right here in the pond with you, and we've got your back.",
    builders: "Building the future?",
  },
  video: {
    title: "A short welcome video.",
    lead: "Captions are on. Press play when you are ready. The video waits until then.",
    label: "Welcome video with captions",
    transcript: "Full text transcript.",
    cards: [
      "Welcome to Quantum leap. A free, read-only guide for everyday people on Base and Ethereum. It never connects to your wallet, never tracks you, and never asks for a seed phrase or private key.",
      'Exposed does not mean broken. If your address shows as "exposed," it simply means your public key is visible onchain. Today\'s wallets still work normally, and you do not need to rush.',
      "What is planned next. Ethereum is planning an upgrade called Bogotá, aimed at around March or April 2027 and not live yet. The goal is to let you keep your exact same wallet address and switch to a stronger quantum-resistant lock in one single step.",
      'Stay calm and verify. Nobody legitimate will message you to "upgrade" your wallet or ask for your recovery words. Use the built-in "Check a link" and "Verify a message" tools anytime. Everything stays on your device.',
      "Take your time. **Never paste a seed phrase or private key anywhere.** Come back whenever you want a calm check.",
    ],
  },
  help: {
    metaTitle: "What to do if…",
    metaDescription:
      "Calm, short steps if you shared your recovery words, someone is asking for them, you sent money to a scammer, you lost a device, you signed something, or you sent crypto to the wrong place.",
    title: "What to do if…",
    lead: "Take one breath. You are in the right place. Open only the line that matches what happened. **This page never asks for your recovery words or your private key**, and it cannot move money.",
    jumpLabel: "What happened.",
    closing:
      "Whatever happened, you can go one step at a time. **This site will never ask for your recovery words (your seed phrase) or your private key.**",
    sections: [
      {
        title: "I typed or shared my recovery words or private key.",
        steps: [
          "Anyone who has your recovery words (your seed phrase) or your private key can move the funds right away. **Move what is left to a new wallet, with new words, before you do anything else.**",
          "Stop typing. Close the page, chat, or app where you entered them. **Do not type those words anywhere else, including this site.**",
          "On a phone or computer you trust, open the wallet app you already use. Create a new wallet. Write the new words on paper, and keep that paper offline.",
          "Send what is left from the old wallet to the new wallet's address. Do it now, yourself. Do not let someone do it for you on a call.",
          "Treat the old wallet as unsafe. Do not use it again.",
        ],
        close:
          "You can still move what is left if you get there first. This site will never ask you for the old words, or the new ones.",
      },
      {
        title: "Someone is asking for my recovery words, key, or to verify or sync my wallet.",
        steps: [
          "Stop. Do not reply, and do not open their link.",
          "**Nobody real ever needs your recovery words (your seed phrase) or your private key.** Not support. Not a friend who works in crypto. Not this site.",
          "Real support does not message you first. If you want the company, open its app or site the way you usually do, from a bookmark, or by typing the address.",
          "Delete the message.",
        ],
        close: "You do not owe them a reply. Waiting is the calm choice. Rushing is the trick.",
      },
      {
        title: "I think I was scammed, or I sent money to a scammer.",
        steps: [
          "Stop sending money. A payment on a blockchain cannot be undone.",
          "**Do not pay anyone who says they can get it back.** That is a second scam. Real agencies do not charge you to file a report.",
          "Keep what you have: the address you paid, the date, the amount, and screenshots of the chat.",
          "If you are in the United States, report it to the FTC at [reportfraud.ftc.gov](https://reportfraud.ftc.gov/) and to the FBI's IC3 at [ic3.gov](https://www.ic3.gov/). Type those addresses yourself.",
          "Outside the United States, tell your local police, and keep the same records.",
        ],
        close:
          "The money may not come back. Writing it down and reporting it was still the useful thing. Being lied to is not your fault.",
      },
      {
        title: "I lost my phone or computer.",
        steps: [
          "If you still have your recovery words, the money is not stuck in the lost device. Those words restore the wallet on a new device.",
          "Some wallets have no 12 or 24 words. A passkey wallet, such as Coinbase Smart Wallet, is one kind. Getting it back depends on the passkey saved with your Apple or Google account, or on a recovery method you already set up in that wallet. If the passkey lived only on the lost device, and you set up no other way back, this page cannot create one.",
          "On another phone or computer you trust, sign in to that Apple or Google account. Then open the wallet and follow its own steps for a lost device. This site cannot sign you in, and it never asks for the passkey.",
          "If this wallet used recovery words, install the app from the store you already use, not from a link in a message. Restore it only inside that app. **Never type the words into a website.**",
          "If the lost device may be in someone else's hands, and the wallet was not locked, move the funds to a new wallet after you are back in.",
        ],
        close:
          "A lost device is a problem. It is not the same as lost money, when the recovery words are still only yours, or when the passkey is still in your Apple or Google account.",
      },
      {
        title: "I signed something, or connected to a site I am unsure about.",
        steps: [
          "Close that site. Do not sign anything else it asks for.",
          "Connecting a wallet shows the site your address. It does not hand over your recovery words. Signing can do more. It can let that site spend a token later, without asking again. That permission is called an approval.",
          "Cancel approvals you do not recognize. Ethereum's own guide shows how, and it names the tools. Open it yourself: [Ethereum's guide to canceling access](https://ethereum.org/guides/how-to-revoke-token-access/). **Do not open a cancel link from a chat or an email.**",
          "If you are still unsure, move the funds to a new wallet from a device you trust.",
        ],
        close:
          "An approval can be canceled. Recovery words that were shared cannot be taken back. If you did not share those words, you can still limit this.",
      },
      {
        title: "I sent crypto to the wrong address or the wrong network.",
        steps: [
          "Check the address and the network once more, slowly. A payment that has already gone through cannot be pulled back.",
          "If you sent it to an exchange, or to a company's account, contact that company through its official site. They may be able to help. A stranger in a chat cannot.",
          "If you sent it to a person's address, only that person can send it back. Be careful of anyone else who offers to.",
          "If you sent it on the wrong network, the same address may still hold it there. Ask the wallet or the exchange, on their real site, whether they can see it.",
        ],
        close:
          "This is a painful mistake, and it happens to careful people. There is no rush to open a recovery link. Read this, then use a site you already trust.",
      },
    ],
  },
  scam: {
    metaTitle: "Check before you click or sign",
    metaDescription:
      "Paste a link, a message, or a wallet signing request. The check stays on your device. It cannot promise that something is okay to open or sign.",
    title: "Check before you click or sign.",
    lead: "Paste a link, a message, or what your wallet is asking you to sign. The check stays on this device. Nothing is sent anywhere, and nothing is stored. A quiet result is not a promise.",
    fieldNote:
      "If the message is about stocks, a currency payment, or a memecoin, the [field guide](/field-guide/) has a short note for [stocks](/field-guide/#stocks), [currency payments](/field-guide/#fx), and [memecoins](/field-guide/#memes). The same page covers AI tools, major networks, and business payments.",
    messageTitle: "A link or a message.",
    label: "Link or message",
    steps: [
      "Copy the suspicious link, email, or text message. **Never copy your seed phrase or private key.**",
      "Paste it in the box below.",
      "Tap Check this to spot common scam tricks. Nothing leaves your device.",
    ],
    placeholder:
      "1) Copy the suspicious link, email, or text (never your seed phrase or private key). 2) Paste it here. 3) Tap Check this. Nothing leaves your device.",
    button: "Check this",
    clearButton: "Clear",
    exampleNote: "Example only — not a real alert. Tap Clear to check your own.",
    exampleMark: "Example",
    exampleMigration: "Fake migration message",
    noscript:
      "This check needs JavaScript turned on. It reads the link or the signing request on this device only. Nothing is sent. The tips below work without JavaScript, and so do the safety guide and the help page.",
    empty: "Paste a link or a message first.",
    warningsTitle: "Warning signs found.",
    clearTitle: "No common warning signs found, but stay careful.",
    clearBody:
      "This only looks for common tricks. It cannot promise the link is okay to open. When you are unsure, do not click.",
    secretTitle: "Stop. That looks like recovery words or a private key.",
    secretBody:
      "**Never paste your recovery words (your seed phrase) or your private key anywhere, including this page.** The box has been cleared, and they were not checked. Nothing was sent. If you already shared them, use a device you trust.",
    secretLink: "What to do if you shared your recovery words.",
    habit:
      "Open sites from your own bookmark, or by typing the address yourself. **Do not sign while someone is rushing you.**",
    helpLink: "What to do if something went wrong.",
    checklistTitle: "Red flags you can spot yourself.",
    reasons: {
      notHttps: "The address does not start with https, so someone on the way could read it.",
      punycode: "The address hides letters inside a code that starts with xn--.",
      mixedScript: "The address mixes alphabets, so it can look like a name you already trust.",
      lookAlike: "This is not the real site. The name only looks close to a well-known one.",
      ipHost: "The address is a row of numbers, not a name you can recognize.",
      shortener: "This is a shortened link. You cannot see where it goes until it opens.",
      longSubdomain: "A very long name sits in front of the site, which can hide the real one.",
      riskyWord: "The address uses a pushy word such as verify, claim, airdrop, or bonus.",
      asksSecret:
        "It asks for your recovery words (your seed phrase) or your private key. **Nobody real ever needs those.**",
      verifyWallet:
        "It asks you to verify, sync, validate, or connect a wallet. That is a common trick. **Hang up, and open the app you already use.**",
      urgency:
        "It rushes you, or it threatens your account. Rushing is the trick. **Do not sign while someone is rushing you.**",
      prize: "It offers a prize, an airdrop, or money that grows. Unexpected money is bait.",
      supportFirst: "It says it is support. Real support does not write to you first.",
      quantumMigration:
        "It says you must migrate or upgrade your wallet now because of quantum computers. A real upgrade is not a surprise message. **Hang up, then check the project's own site yourself.**",
      deepfake:
        "A familiar voice, or a message from family or a boss, can be copied. **Call them back on a number you already know**, and do not send anything during this conversation.",
      signClaim:
        "It asks you to sign in order to claim an airdrop, a refund, or a prize. A signature can let someone move your tokens. Do not sign to claim something.",
      moveFunds:
        "It tells you to move your funds to another wallet. A stranger should not choose that wallet.",
      remoteApp: "**It asks you to install an app or share your screen.** That can hand over your device.",
      stockOffer:
        "It offers pre-IPO shares or a tokenized stock. **Do not buy because a chat says the shares are reserved for you.**",
      fxTrap:
        "It promises a currency profit, or it says a memo is not needed. **Check the official contract, the network, and any memo before you send.**",
      memeTrap:
        "It looks like a honeypot, a fake claim, or a coin you can buy and cannot sell. **Do not sign a claim, and do not connect the wallet that holds your savings.**",
    },
    sign: {
      title: "Before you sign.",
      lead: "Paste what your wallet is asking you to sign. This page reads it here. Nothing is sent, and it only spells out what we can see.",
      label: "Signing request",
      steps: [
        "In your wallet prompt, copy the signing text, JSON, or 0x... data. **Never copy your seed phrase or private key.**",
        "Paste it in the box below.",
        "Tap Explain this to see what signing would let someone do, in plain words. Nothing leaves your device.",
      ],
      placeholder:
        "1) Copy the signing text, JSON, or 0x... data (never your seed phrase or private key). 2) Paste it here. 3) Tap Explain this. Nothing leaves your device.",
      button: "Explain this",
      examplesLabel: "Try an example",
      exampleApprove: "Unlimited token approval",
      exampleNft: "NFT collection access",
      examplePermit: "Gasless permit signature",
      empty: "Paste a signing request first.",
      high: "High risk.",
      caution: "Caution.",
      note: "Take a moment.",
      unlimitedAmount: "Unlimited (all of this token)",
      noscript:
        "Reading a signing request needs JavaScript. It stays on this device. Nothing is sent. The list below still explains signing requests that can empty a wallet. If you cannot read what a signature does, do not sign it.",
      staticTitle: "Signing requests you can refuse yourself.",
      static: [
        "An unlimited token approval lets another address spend all of that token in your wallet, without asking you again.",
        "Allowing an address to manage a whole NFT collection lets it move every item in that collection.",
        "A permit signature can let someone move tokens later, even though you did not pay a fee for that step.",
        "A raw hash has no readable meaning. Signing it can authorize almost anything.",
      ],
      summaries: {
        approveUnlimited:
          "This lets that address spend ALL of this token in your wallet without asking you again.",
        approveRevoke: "This sets spending permission back to zero. That is a revoke.",
        approveLimited:
          "This lets that address spend up to the amount shown of this token, without asking you again.",
        increaseUnlimited:
          "This raises spending permission with no ceiling. That address could spend ALL of this token.",
        increaseZero: "This adds nothing to the spending permission.",
        increaseLimited: "This raises how much that address may spend of this token.",
        nftOn: "This lets that address move EVERY item in this NFT collection.",
        nftOff: "This turns off that address's permission to move the collection.",
        transfer: "This sends tokens to the address shown.",
        transferFrom: "This moves tokens from one address to another. The receiver is shown below.",
        permit:
          "An off-chain signature can still let someone move tokens later, without you paying a fee.",
        permitUnlimited:
          "This signature lets that address spend ALL of this token later, without asking you again, and without you paying a fee.",
        typedData:
          "This is a typed signature. An off-chain signature can still let someone act later, without you paying a fee. Read the name and the contract below.",
        blind:
          "This is a raw hash with no readable meaning. Signing it can authorize almost anything. Do not sign it unless you made the request yourself in an app you opened. If this is a private key, do not paste it anywhere. Nothing was sent.",
        unknown:
          "We don't recognize this contract action yet. Don't sign unless you started it yourself from an app you trust.",
        incomplete:
          "This signing request is incomplete, so we cannot read what it would do. Don't sign something you cannot read.",
        messageSign:
          "This asks you to sign a message. Read every word. If the words are a jumble you cannot read, do not sign.",
        notSigning:
          "This does not look like a signing request. If it is a message, use the checker above. Don't sign something you cannot read.",
      },
      facts: {
        spender: "Spender",
        operator: "Operator",
        recipient: "Receiver",
        from: "From",
        amount: "Amount",
        deadline: "Deadline",
        domain: "App name",
        contract: "Contract",
        type: "Signature type",
        selector: "Action code",
        message: "Message",
      },
      flags: {
        unlimited: "This amount is unlimited.",
        farDeadline: "The deadline is very far away, so this permission can last a long time.",
        missingDeadline: "No deadline is shown, so this may not expire.",
        offChain:
          "This is not a transaction you send yourself. Someone else can use the signature later.",
      },
    },
  },
  checker: {
    title: "Quick check.",
    intro:
      "Paste a public address (it starts with 0x) or a name like name.eth. Those names are called ENS. We only read public information. **We never ask for a seed phrase or a private key.**",
    rpcNote:
      "To check, we ask two public services, {ethHost} and {baseHost}, about this address. Only the public address is sent. Nothing is saved.",
    noscript:
      "This check needs JavaScript turned on. It only sends the public address. Nothing else is sent, and nothing is saved. The safety guide, the help page, and the scam tips all work without it.",
    secretTitle: "That looks like a seed phrase or a private key.",
    secretBody:
      "**Never paste these anywhere.** This site never needs them. Nothing was sent, and the box has been cleared.",
    secretLink: "What to do if you shared your recovery words.",
    label: "Address or a name like name.eth",
    placeholder: "0x… or name.eth",
    samplesLabel: "Try a sample",
    submit: "Check address",
    working: "Checking…",
    errorEmpty: "Enter an address or a name like name.eth.",
    errorInvalid: "That does not look like an address or a name like name.eth.",
    errorBadAddress:
      "That looks like an address, but it is not valid. An address is 0x followed by 40 letters (a–f) and digits.",
    errorEns:
      "We could not find that name on Ethereum. Names like name.eth are called ENS.",
    errorUnknown: "We could not reach Ethereum or Base. Nothing was changed. Try again in a moment.",
    note: "We look up two public facts on Ethereum and Base: how many transactions this address has sent, and whether a program lives at that address. That is all.",
    sampleLead: "Not sure yet? Try a public example. Nothing connects to your wallet.",
    sampleNote: "Public example: {description} This is the same read-only check.",
    chainFailed: "Could not read this network. Try again in a moment.",
    chainContractDetail: "Contract code is at this address.",
    chainNever: "Has never sent a transaction.",
    chainDelegated:
      "No transaction sent, but the key was shown when this address handed work to a program.",
    sentOne: "Has sent 1 transaction.",
    sentMany: "Has sent {n} transactions.",
    meansTitle: "What this means for you.",
    reassurance:
      "**Exposed does not mean broken.** No computer that exists today can take funds from a visible key, and no action is needed today. Read the [safety guide](/safety/).",
    resolved: "Resolved on Ethereum to",
    overall: "Overall",
    meaning: "What this means",
    chains: "What we saw on each network.",
    failed: "Could not read this network.",
    freshBadge: "Not sent here.",
    exposedBadge: "Key already visible.",
    contractBadge: "Contract.",
    delegatedNote:
      "This address let a program act for it. The key that did that is already visible. It is still a normal account, not a program of its own. For the curious: the technical name is EIP-7702.",
    jsonTitle: "Machine-readable result.",
    jsonNote: "This JSON stays in English so other programs can read it. It contains no secrets.",
    copyJson: "Copy JSON",
    copied: "Copied",
    copyFailed: "Copy failed",
    explainerFreshTitle: "Could my key be visible somewhere else?",
    explainerFresh:
      "This check only looks at Ethereum and Base. A signature, or a send on another network, can show the key even when those two look quiet. That is okay. **Exposed does not mean broken.** [Read the longer answer](/faq/#elsewhere).",
    explainerExposedTitle: "Exposed does not mean broken.",
    explainerExposed:
      "Lots of wallets people use every day are in this group. Nothing was stolen, and nothing is urgent. When networks support quantum-safe accounts, moving will be a planned step. Until then, ignore anyone who says you must act tonight.",
    explainerContractTitle: "A contract is a program, not a key.",
    explainerContract:
      "The address holds code. The quick check cannot see who is allowed to move its funds. A contract is not automatically quantum-safe. [Read about passkeys and smart wallets](/faq/#passkeys).",
    resultTitle: {
      fresh: "Not visible on Ethereum or Base.",
      "exposed-eoa": "Key already visible.",
      contract: "This is a contract.",
    },
    resultBody: {
      fresh:
        "This address has not sent a transaction on Ethereum or Base. On those two networks, the key is still hidden. If you have used this wallet on another network, or signed a message or an approval with it, the key may already be visible. That is okay. Exposed does not mean broken.",
      "exposed-eoa":
        "This address has already sent a transaction, so its public key is visible. That is normal for a wallet that has been used. Nothing is in danger, and there is no rush.",
      contract:
        "This address holds a program (a contract). The quick check cannot see its owners. Having code does not by itself make the funds quantum-safe.",
    },
  },
  samples: {
    fresh: {
      label: "A quiet address",
      description: "A public burn address that has not sent a transaction.",
    },
    exposed: {
      label: "A used wallet",
      description: "A well-known address that has sent transactions.",
    },
    contract: {
      label: "A shared account",
      description: "A known Safe contract on Ethereum.",
    },
  },
  mini: {
    toggle: "New here? A 3-step tour",
    hint: "About two minutes. You can skip it.",
    step: "Step",
    of: "of",
    back: "Back",
    next: "Next",
    skip: "Skip",
    close: "Close",
    steps: [
      {
        title: "How public keys work.",
        body: "Your address is like a mailbox number. Anyone can see it. The key that opens it stays hidden until the wallet is used in a way that shows the key. Sending on Ethereum or Base is one way. A signed message, or a send on another network, can show it too. Seeing the key does not mean the wallet is in danger.",
      },
      {
        title: "A real upgrade vs. a scam.",
        body: "A real quantum-safe upgrade will be announced on sites you already trust, and it will not ask for your seed phrase. Anyone who says “act now or lose everything” is the thing to ignore. [Base](https://base.org), [Ethereum](https://ethereum.org), and [Safe](https://safe.global) are the official homes. The [safety guide](/safety/) walks through the difference.",
      },
      {
        title: "What you can do right now.",
        body: "Run the quick check on a public address. Then pick a path. All five guides are ready to read now. They explain what to do. Nothing here connects a wallet or moves funds.",
      },
    ],
  },
  walk: {
    metaTitle: "Walk me through it",
    metaDescription:
      "A short, calm guide to what a public key is, what the quick check can see, and what you can do while you wait.",
    title: "Walk me through it.",
    lead: "Seven short steps. You can leave and come back. We only remember the step on this device.",
    progress: "Guide progress",
    step: "Step",
    of: "of",
    back: "Back",
    next: "Next",
    startOver: "Start over",
    yours: "This matches your check.",
    steps: [
      {
        title: "What's happening.",
        body: "Some math that protects wallets today will not hold up against a big enough quantum computer. That computer does not exist yet. You have time. This guide explains the idea in plain words. It does not move anything.",
      },
      {
        title: "Find your address.",
        body: "An address is a public mailbox number. It starts with 0x, or it can be a name like name.eth. The key that opens the mailbox is separate. This site never asks for that key, or for a seed phrase.",
      },
      {
        title: "Check it.",
        body: "Paste a public address below, or try a sample. We read public information on Ethereum and Base. If you skip this, the next step still makes sense.",
      },
      {
        title: "What it means.",
        body: "There are three kinds of result. The one that matches your check is marked. If you have not checked yet, read all three. None of them means you must act tonight.",
        branches: [
          {
            kind: "fresh",
            title: "Not visible on Ethereum or Base.",
            body: "No transaction was sent on those two networks, so the key is not visible there. A signature or another network can still show it. That is okay.",
          },
          {
            kind: "exposed-eoa",
            title: "Key already visible.",
            body: "The address has been used, so the public key is visible. This is normal. Exposed does not mean broken.",
          },
          {
            kind: "contract",
            title: "This is a contract.",
            body: "The address holds a program. The check cannot see who controls it. Code alone is not a quantum shield.",
          },
        ],
      },
      {
        title: "What to do now.",
        body: "Nothing urgent. Keep using wallets you already trust. Ignore messages that demand a seed phrase. The [habits for the wait](/paths/keep-me-safe/) page lists what you can do while you wait. If you use an AI tool, trade, or send business payments, the [field guide](/field-guide/) has a short note for that.",
      },
      {
        title: "What to do later.",
        body: "Ethereum is planning an upgrade called Bogotá, aimed at around March or April 2027, with details still being finalized, and it is not live yet. The goal is that you can keep your exact same wallet address and everything in it, and switch to a stronger quantum-resistant lock in one single step, instead of moving everything to a new wallet. In that one step, your old lock is turned off for good, and if anything goes wrong it cancels cleanly so you cannot get locked out. You do not need to do anything today: plan to upgrade in your wallet app when it is ready, before old locks become weak.",
      },
      {
        title: "You did it.",
        body: "You know what the check can and cannot see. That is the whole first step. The other guides are ready to read whenever you want. They explain what to do, and they never connect a wallet or move funds.",
      },
    ],
  },
  paths: {
    index: {
      metaTitle: "Choose your path",
      metaDescription:
        "Five read-only guides. All five are ready to read now. Nothing here connects a wallet or moves money.",
      title: "Choose your path.",
      lead: "Pick the one that fits. All five guides are ready to read now. Nothing here connects a wallet or moves money.",
    },
    cards: {
      doItMyself: {
        title: "Do it myself.",
        tagline:
          "A checklist you can read alone. It explains the steps. It does not move money.",
        cta: "Read the steps",
      },
      walk: {
        title: "Walk me through it.",
        tagline:
          "A calm, step-by-step tour for a first visit. No wallet to connect, no rush, and you can leave and come back.",
        cta: "Start the guide",
      },
      keep: {
        title: "Not yet — habits for the wait.",
        tagline:
          "No migration today. Practical habits you can follow while you wait. Nothing on this page moves funds.",
        cta: "Read the guidance",
      },
      bring: {
        title: "Bring someone I trust.",
        tagline:
          "How to sit with someone you trust and read together. It does not hand them your recovery words.",
        cta: "Read the steps",
      },
      org: {
        title: "I run an organization.",
        tagline:
          "A planning list for a team that shares funds. It does not scan accounts or move money.",
        cta: "Read the steps",
      },
    },
    statusLive: "Available now.",
    statusSoon: "Maybe later.",
    statusGuide: "Available now.",
  },
  notify: {
    title: "A note about updates.",
    body: "When there is news, it will be on this page and in the public repository.",
    alerts: "We may add alerts later.",
    repo: "Open the repository.",
    note: "This page never asks for a wallet, a seed phrase, or a private key.",
  },
  safety: {
    metaTitle: "Safety guide",
    metaDescription:
      "How to tell a real migration from a fake one, and why this site will never ask for a seed phrase.",
    title: "Safety guide.",
    lead: "The most common trick is urgency. **A real change does not need your seed phrase, and it does not happen because a stranger is in a hurry.**",
    companionTitle: "More safety notes.",
    fieldLink: "Broader money & crypto safety",
    fieldBody: "Plain notes for AI tools, major networks, stocks, currency payments, and memecoins. **The field guide never asks for your recovery words or your private key.**",
    guardrailsLink: "AI spending limits",
    guardrailsBody: "Practice daily caps, allowed addresses, a waiting period, approval by a person, and an off switch. **The practice page does not control a real wallet or payment.**",
    sections: [
      {
        id: "never",
        title: "What we will never ask for.",
        blocks: [
          p("**Your seed phrase (the 12 or 24 words) and your private key stay yours.** No website needs them to look at a public address, including this one."),
          p("We never hold your funds. The quick check only reads public information that anyone can look up."),
          danger("**Never type a seed phrase into a website, including this one.** If a page, email, or chat asks for it, it is a scam."),
        ],
      },
      {
        id: "scams",
        title: "How the scams sound.",
        blocks: [
          p("They often wear a new headline: “quantum upgrade”, “wallet is exposed”, “migrate tonight”. The ask underneath is old."),
          ul([
            "A countdown, or “your funds will be frozen.”",
            "A link you did not look up yourself.",
            "**A request for your seed phrase, private key, or a remote-control app.**",
            "A stranger who wants to “do it for you” in a call.",
          ]),
          p("**Close the tab. Open the official site from a bookmark or by typing it.** [Base](https://base.org), [Ethereum](https://ethereum.org), and [Safe](https://safe.global) are the homes to start from."),
          p("If you use an AI tool, trade stocks, currency, or memecoins, or send business payments, the [field guide](/field-guide/) has plain notes for each."),
        ],
      },
      {
        id: "not-a-shield",
        title: "A smarter wallet is not a quantum shield.",
        blocks: [
          p("A passkey or a smarter wallet still uses today’s math. That does not, by itself, put the funds beyond a future quantum computer. Passkeys, smart wallets, and hardware devices can still help against today’s thefts."),
          p("A passkey on Ethereum today uses the same family of signatures wallets already use (ECDSA on a P-256 curve, also called secp256r1, via WebAuthn ES256). RIP-7212 adds a precompile for that curve. It is not post-quantum. On 30 December 2026, NIST marked P-256 as deprecated for systems that follow its rules ([NIST timeline](https://csrc.nist.gov/projects/crypto-transitions/timelines)). A passkey wallet still works today."),
          p("A contract can change its rules only when it was built to allow that, and only when the current owners agree. Not every contract can. [Read the FAQ on passkeys](/faq/#passkeys)."),
          p("Deploying a contract before you send funds is a long-term precaution, not an emergency. [Read why](/faq/#deploy-first)."),
          p("A hardware wallet that mentions post-quantum math is describing the device, not your coins. The coins stay on today’s chains until those chains change. [Read the hardware notes](/faq/#hardware)."),
        ],
      },
      {
        id: "targeted",
        title: "If you think you've been targeted.",
        blocks: [
          ol([
            "**Stop. Do not type a seed phrase anywhere.**",
            "**Do not install software from the message.**",
            "Open your wallet the way you usually do, from the app you already trust.",
            "If funds moved and you did not do it, contact the wallet vendor through their official site. This site cannot reverse a transaction.",
          ]),
          good("You are allowed to go slowly. Urgency is the scammer’s tool, not yours."),
        ],
      },
    ],
  } satisfies { sections: { id?: string; title: string; blocks: TextBlock[] }[] } & Record<string, unknown>,
  guardrails: {
    metaTitle: "AI spending limits",
    metaDescription:
      "Practice daily caps, allowed addresses, waiting periods, approval by a person, and an off switch. This page does not control a real wallet, assistant, or payment.",
    title: "AI spending limits.",
    lead: "An AI assistant can be asked to pay, or tricked into paying. Simple limits can stop a bad request before money moves. **This page is a practice tool and a guide. It does not control a real wallet, an AI assistant, or a payment.**",
    practiceNote:
      "**Nothing you type here leaves this device. Never paste a seed phrase or a private key.** The amounts and addresses below are made-up examples.",
    practiceTitle: "Try the practice limits.",
    steps: [
      "Fill in the example limits, or type your own practice numbers. **Never paste a seed phrase or a private key.**",
      "Try an example payment from the imaginary assistant, or type a practice amount and address.",
      "Read whether the practice request would be allowed, held for a person, delayed, or stopped.",
    ],
    limitsTitle: "Example limits.",
    offLabel: "Instant off switch is on.",
    dailyLabel: "Daily spending cap.",
    dailyPlaceholder: "Example: 50",
    spentLabel: "Already spent today.",
    spentPlaceholder: "Example: 10",
    allowedLabel: "Allowed recipient addresses.",
    allowedPlaceholder: "Example: one made-up address on each line.",
    delayLabel: "Waiting period, in minutes.",
    delayPlaceholder: "Example: 30. Use 0 for no wait.",
    approveLabel: "Ask a person above this amount.",
    approvePlaceholder: "Example: 20",
    requestTitle: "Example payment request.",
    amountLabel: "Amount.",
    amountPlaceholder: "Example: 8",
    recipientLabel: "Recipient address.",
    recipientPlaceholder: "Example: a made-up 0x address.",
    button: "Check this practice request",
    clearButton: "Clear",
    exampleNote: "Example only. These amounts and addresses are made up. Tap Clear to start again.",
    examplesLabel: "Try an example",
    exampleMark: "Example",
    exampleLimits: "Fill in the example limits",
    exampleSmall: "Small payment, with a wait",
    exampleHeld: "Amount that needs a person",
    exampleUnknown: "Address that is not on the list",
    exampleDaily: "Payment over the daily cap",
    exampleOff: "Off switch is on",
    exampleOpen: "Small payment, with no wait",
    empty: "Fill in the example limits and the practice payment first.",
    invalidAmount: "Type the amount as a number greater than zero, such as 8.",
    invalidCap: "Type the daily cap as a number, such as 50.",
    invalidSpent: "Type what was already spent today as a number, such as 10.",
    invalidDelay: "Type the waiting period as a number of minutes, such as 30. Use 0 for no wait.",
    invalidApprove: "Type the approval amount as a number, such as 20.",
    invalidRecipient: "A practice address starts with 0x and then has 40 letters and numbers.",
    invalidAllowed: "Each allowed address should start with 0x and then have 40 letters and numbers.",
    unitNote: "Use made-up practice coins. These numbers are not real money.",
    allowedTitle: "This practice request would be allowed.",
    allowedBody:
      "The amount is within the example limits, the address is on the example list, and the waiting period is zero. This page does not send anything.",
    heldTitle: "This practice request would be held for a person.",
    heldBody:
      "The amount is above the example limit where a person must approve. The payment would wait for that person. This page does not send anything.",
    delayedTitle: "This practice request would wait.",
    delayedBody:
      "The example waiting period is {minutes} minutes. A person can still stop the payment during the wait. This page does not send anything.",
    stoppedOffTitle: "This practice request would be stopped.",
    stoppedOffBody:
      "The off switch is on, so every example payment is stopped. This page does not control a real assistant.",
    stoppedRecipientTitle: "This practice request would be stopped.",
    stoppedRecipientBody:
      "That address is not on the example list of allowed addresses. The payment is stopped. This page does not send anything.",
    stoppedDailyTitle: "This practice request would be stopped.",
    stoppedDailyBody:
      "This amount, plus what was already spent today, is more than the daily cap. The payment is stopped. This page does not send anything.",
    secretTitle: "Stop. That looks like recovery words or a private key.",
    secretBody:
      "**Never paste your recovery words (your seed phrase) or your private key anywhere, including this page.** That field has been cleared, and it was not checked. Nothing was sent. If you already shared them, use a device you trust.",
    secretLink: "What to do if you shared your recovery words.",
    noscript:
      "The practice simulator needs JavaScript turned on. It stays on this device. Nothing is sent. The guide and the blueprint below still explain the limits, and they work without JavaScript.",
    guideTitle: "Five limits, in plain words.",
    guide: [
      {
        title: "Daily spending cap.",
        body: "A daily cap is the most an assistant may spend in one day. In the example, the cap is 50 practice coins and 10 have already been spent. A request for 45 would pass the cap, so it is stopped. **A cap does not make a payment wise. It only limits how much can leave in a day.**",
      },
      {
        title: "Allowed recipient addresses.",
        body: "An allowed list is the short set of addresses the assistant may pay. The examples use made-up addresses, such as 0x1111111111111111111111111111111111111111 for a practice shop. An address that is not on the list is stopped, even if the amount is small. **Check a new address with the person or the bill, not with the assistant.**",
      },
      {
        title: "Waiting period.",
        body: "A waiting period holds a payment for a set time, such as 30 minutes, before it can go out. The wait gives a person time to notice a strange request and stop it. A wait of 0 means there is no delay in this practice.",
      },
      {
        title: "Approval by a person.",
        body: "Above a set amount, a person must approve the payment. In the example, that amount is 20 practice coins. A request for 25 is held. The assistant does not decide alone. **Two people are better still when the payment is large or unusual.**",
      },
      {
        title: "Instant off switch.",
        body: "An off switch stops every payment from the assistant at once. Use it if a request looks wrong, if the assistant was given a bad instruction, or if you simply want spending to pause. Turning it back on should be a calm, separate step.",
      },
      {
        title: "What this practice does not do.",
        body: "This page does not connect a wallet, talk to an AI assistant, or move money. It only shows what these example rules would do with made-up numbers. A real wallet or assistant would need its own controls. **Never give an assistant your recovery words or your private key.**",
      },
    ],
    blueprintTitle: "Open-source blueprint.",
    blueprintLead:
      "These ideas are free to copy. A wallet, an assistant, or a small team can adopt the same limits. This site is open source, and the practice page is only a teaching sketch.",
    blueprint: [
      {
        title: "Keep the rules easy to read.",
        body: "Write the daily cap, the allowed addresses, the waiting period, the approval amount, and the off switch where a person can see them. Use plain labels. Show a practice mode before any real payment is possible.",
      },
      {
        title: "Check the rules in a steady order.",
        body: "Refuse a seed phrase or a private key first. If the off switch is on, stop. If the address is not allowed, stop. If the day would pass the cap, stop. If the amount is above the approval limit, hold it for a person. If a waiting period is set, delay. Only then allow the request.",
      },
      {
        title: "Leave a person in charge.",
        body: "An assistant can suggest a payment. A person should still be able to approve a larger amount, cancel a waiting payment, and turn the off switch on. **The assistant should never be able to raise its own limits.**",
      },
      {
        title: "Say what the tool does not do.",
        body: "A guardrail sketch is not a wallet, and it is not a promise that money cannot be lost. Publish the rules, keep secrets off the page, and tell people that practice numbers are examples.",
      },
    ],
    closing:
      "If you want habits for AI messages, copied voices, and links, read the AI notes in the [field guide](/field-guide/#ai). This practice page still does not control a real payment.",
  },
  fieldGuide: {
    metaTitle: "Field guide",
    metaDescription:
      "Plain steps for AI tools, major networks, stocks, currency payments, and memecoins. Written for everyday payments, traders, and businesses.",
    title: "Field guide.",
    lead: "Five areas, and three roles inside each one. Pick the line that sounds like you. **This page never asks for your recovery words (your seed phrase) or your private key.**",
    areasLabel: "Five areas.",
    rolesLabel: "Three roles.",
    allRoles: "All roles",
    audiences: [
      { id: "people", title: "Regular people and payments" },
      { id: "traders", title: "Traders" },
      { id: "business", title: "Businesses" },
    ],
    areas: [
      {
        id: "ai",
        title: "AI and money.",
        short: "AI.",
        lead: "An AI tool can write a message, copy a voice, or open a link. **Never share your recovery words (your seed phrase), your private key, or a login with an AI tool or a bot.** If an assistant can send a payment, practice daily limits, allowed addresses, a waiting period, approval by a person, and an off switch on [AI spending limits](/guardrails/).",
        audiences: [
          {
            id: "people",
            tips: [
              "**Never paste recovery words, a private key, or a login into a chat with an AI.** A real helper does not need them.",
              "A familiar voice or face on a call can be copied. **Hang up and call back on a number you already know.**",
              "Treat a link from an AI chat like a link from a stranger. Check it on [Check a link](/check-link/) before you open it or sign.",
              "If a message claims to be from a person or a charity, check the signature on [Is this really them?](/verify/). A match shows which wallet signed. It does not prove who owns that wallet.",
            ],
          },
          {
            id: "traders",
            tips: [
              "**Never give an AI agent an unlimited approval or unlimited spending.** Keep each approval small, and cancel ones you do not use.",
              "A fake “AI auto-trading” offer often asks you to connect a wallet or send funds first. **Do not connect a wallet, and do not send.**",
              "A bot that messages you first is not your trading desk. Open the app you already use.",
              "Before you sign, paste the request into [Check a link](/check-link/) and read what it would allow.",
            ],
          },
          {
            id: "business",
            tips: [
              "**Two people should approve any payment an AI tool suggests.** One person, or one bot, should not move the treasury alone.",
              "Keep operating wallets apart from reserves. An assistant may see the operating wallet. It should not hold the reserve keys.",
              "A cloned voice can sound like a manager. **Hang up and confirm the payment on a channel the team already uses.**",
              "If an invoice or a wallet address arrives by email or chat, **check it on a channel you already trust before anyone pays.**",
            ],
          },
        ],
      },
      {
        id: "majors",
        title: "Bitcoin, Ether, Solana, and other major networks.",
        short: "Majors.",
        lead: "Large networks use public addresses. The secret that controls an address stays with you. **A real upgrade is announced ahead of time. It does not arrive as an urgent message.**",
        audiences: [
          {
            id: "people",
            tips: [
              "A phone wallet is handy for small payments. **Keep savings on a hardware wallet, or in a wallet you do not use for daily clicks.**",
              "A look-alike address can match the first and last characters of one you know. **Compare the whole address, and send a small test amount first.**",
              "Address poisoning leaves a similar address in your history. Copy the address from the person or the bill, not from an old transaction.",
              "If someone rushes a “quantum migration” or a “validator upgrade,” stop. Read the [safety guide](/safety/).",
            ],
          },
          {
            id: "traders",
            tips: [
              "**Keep approvals minimal.** Approve only the amount you mean to use, then cancel the rest.",
              "Use a separate wallet for trading. Do not keep long-term holdings in the wallet that signs every day.",
              "A new token or pool can copy a famous name. Check the contract on the network’s own explorer, opened from a bookmark.",
              "Impersonator bots show up in trading chats. **Nobody real needs your recovery words (your seed phrase) or your private key.**",
            ],
          },
          {
            id: "business",
            tips: [
              "**Use a multisig, or approval from two people, before reserves move.**",
              "Keep the operating wallet small. Move out of reserves only what the week needs.",
              "Confirm a new vendor address by calling a number you already have, not by replying to the message that brought the address.",
              "A surprise note to upgrade the treasury now is a reason to pause, not to sign.",
            ],
          },
        ],
      },
      {
        id: "stocks",
        title: "Brokerage accounts and tokenized stocks.",
        short: "Stocks.",
        lead: "A brokerage account and a token that claims to be a stock are different things. **Never share a 2FA code, recovery words, or a private key with someone who offers to help you buy.**",
        audiences: [
          {
            id: "people",
            tips: [
              "Fake pre-IPO offers and “tokenized stock” messages often arrive in a chat. **If you cannot find the issuer on the regulator’s own site, do not buy.**",
              "Open your brokerage from your own bookmark. Do not use a link in a text or an email.",
              "A SIM swap can steal the phone number that receives your codes. Ask your carrier for a port lock, and use an authenticator app when the broker offers one.",
              "If money already went to a fake offer, start at [What to do if…](/help/). **Do not pay a second person who says they can get it back.**",
            ],
          },
          {
            id: "traders",
            tips: [
              "A token with a stock’s name is not the share itself unless the issuer says so on its official site.",
              "**Check the issuer and the regulator before you trade a tokenized stock.** A screenshot of a chart is not proof.",
              "Keep the trading wallet apart from the account that holds long-term savings.",
              "Do not sign a wallet prompt just because a ticker looks familiar. Read it on [Check a link](/check-link/) first.",
            ],
          },
          {
            id: "business",
            tips: [
              "Company brokerage accounts need named people, not a shared password.",
              "**Require two approvals before a large purchase or a withdrawal.**",
              "Phishing aimed at finance staff often looks like a broker or a regulator. Call the number on the official site.",
              "Do not let anyone paste a 2FA code into a chat, including a chat with an AI tool.",
            ],
          },
        ],
      },
      {
        id: "fx",
        title: "Currency exchange, stablecoins, and payments across borders.",
        short: "FX.",
        lead: "A stablecoin payment and a bank wire can both go to the wrong place. **Copy a stablecoin contract address from the issuer’s official site, and match the network before you send.**",
        audiences: [
          {
            id: "people",
            tips: [
              "Dollar stablecoins like USDC exist on several networks, including Base and Ethereum. **Check both the network and the official issuer address before you send or receive a payment.**",
              "Some networks need a memo or a tag. **If the official instructions ask for a memo, include it.** A missing memo can lose the payment.",
              "Check the fee and the official rail before you wire or convert. A stranger’s better rate in a chat is not a bank.",
              "Romance and investment chats that move to crypto are a common trap. **Do not send money to someone you have not met, to unlock a profit.**",
              "An offer of currency arbitrage with a promised profit is a reason to stop. Walk away, and do not send a deposit.",
            ],
          },
          {
            id: "traders",
            tips: [
              "Confirm the stablecoin contract and the chain. The same ticker on another network can be a different token.",
              "Send a small test amount before a large conversion.",
              "A bot that promises a locked currency profit and asks you to connect a wallet is not an exchange.",
              "**Never approve a contract you have not checked.** Read the prompt on [Check a link](/check-link/).",
            ],
          },
          {
            id: "business",
            tips: [
              "Write the approved stablecoin, network, and memo in the payment procedure. Staff should not take those details from an email alone.",
              "**A second person checks the address and the network before a cross-border payment leaves.**",
              "Keep operating funds apart from reserves, including stablecoin balances.",
              "If a vendor changes bank or wallet details, confirm on a phone number you already had.",
            ],
          },
        ],
      },
      {
        id: "memes",
        title: "Memecoins and fast-moving community tokens.",
        short: "Memes.",
        lead: "A funny name can hide a contract that will not let you sell. **Never sign a blind approve or setApprovalForAll prompt for a claim, an airdrop, or a new token.**",
        audiences: [
          {
            id: "people",
            tips: [
              "A look-alike ticker can copy a popular coin. **Check the contract address, not just the name.**",
              "An airdrop or claim link can drain a wallet. Do not connect a wallet that holds your savings.",
              "**Keep a small separate play wallet, apart from the wallet that holds your main savings.**",
              "If a site asks for recovery words to claim a prize, leave. See [What to do if…](/help/).",
            ],
          },
          {
            id: "traders",
            tips: [
              "A honeypot lets you buy and then blocks the sale. Try a tiny buy and a tiny sell before a larger trade.",
              "Impersonator bots post fake contracts under a launch announcement. Open the project’s official site yourself.",
              "Keep approvals short. Cancel an approval when the trade is done.",
              "**Do not keep meme trades in the same wallet as rent, payroll, or savings.**",
            ],
          },
          {
            id: "business",
            tips: [
              "Do not chase a memecoin with the operating wallet or the reserve wallet.",
              "If staff trade personally, that belongs in their own wallet, not the treasury.",
              "Two people review any new token the business is asked to accept as payment.",
              "Treat a claim link sent to the team as phishing until someone checks it on [Check a link](/check-link/).",
            ],
          },
        ],
      },
    ],
    closing:
      "This guide cannot promise how a coin, a stock, or a payment will turn out. It can help you slow down. **We will never ask for your recovery words (your seed phrase) or your private key, and we never hold your funds.** If something already went wrong, start at [What to do if…](/help/).",
  },
  faq: {} as ArticleContent,
  about: {} as ArticleContent,
  keep: {} as ArticleContent,
  soon: {
    doItMyself: {} as ArticleContent,
    bring: {} as ArticleContent,
    org: {} as ArticleContent,
  },
  verify: {
    metaTitle: "Is this really them?",
    metaDescription:
      "Paste a published message, its signature code, and optionally an official wallet address. The check stays on this device. A matching signature does not prove who someone is.",
    title: "Is this really them?",
    lead: "A signature can show that one wallet signed these exact words. It cannot, by itself, prove that the wallet belongs to the person or charity you have in mind.",
    fieldNote:
      "A business checking a vendor or treasury note, a trader reading a project announcement, or anyone checking a charity message can use this page. For everyday habits across AI, major networks, stocks, currency payments, and memecoins, read the [field guide](/field-guide/).",
    steps: [
      "Copy the exact message and the 0x... signature code the person or organization published. **Never paste a seed phrase or private key.**",
      "Optionally paste the public 0x... address **from their official website, not from the same DM or post.**",
      "Tap Check signature to check it on this device. Nothing leaves your device.",
    ],
    messageLabel: "Exact message",
    messagePlaceholder: "Paste the exact message that was signed.",
    signatureLabel: "Signature code (0x...)",
    signaturePlaceholder: "Paste the 0x signature code.",
    addressLabel: "Official wallet address (optional)",
    addressPlaceholder: "Paste the 0x address from their official website.",
    button: "Check signature",
    clearButton: "Clear",
    exampleNote: "Example only — not a real proof. Tap Clear to check your own.",
    examplesLabel: "Try an example",
    exampleMark: "Example",
    exampleMatch: "Matching signed note",
    exampleEdited: "Edited message (mismatch)",
    empty: "Paste the exact message and the signature code first.",
    badAddress:
      "That official address is not a wallet address. A wallet address starts with 0x and then has 40 letters and numbers.",
    matchTitle: "Signature matches this address.",
    matchBody:
      "This confirms that this wallet address signed these exact words. Still double-check from an independent official website that this address truly belongs to the person or organization.",
    mismatchTitle: "Signature does NOT match.",
    mismatchBody:
      "The address that signed is not the official address you pasted. Either the message was changed, even by one character, or a different wallet signed it. Do not trust it.",
    expectedLabel: "Official address you pasted",
    signedLabel: "Address that signed",
    recoveredTitle: "Signed by this address.",
    recoveredBody:
      "Compare this address character by character with the address on the person's or charity's official site. Do not compare it only with the DM or the post that sent it.",
    invalidTitle: "This is not a valid signature.",
    invalidBody:
      "A personal message signature for Ethereum or Base is 0x plus 130 letters and numbers. This text is not that shape, or it is damaged, so no address can be read from it.",
    caveat:
      "This offline check reads a standard wallet signature. An organization that uses a smart-contract wallet or a multisig checks signatures a different way, on the network itself.",
    secretTitle: "Stop. That looks like recovery words or a private key.",
    secretBody:
      "**Never paste your recovery words (your seed phrase) or your private key anywhere, including this page.** That field has been cleared, and it was not checked. Nothing was sent. If you already shared them, use a device you trust.",
    secretLink: "What to do if you shared your recovery words.",
    noscript:
      "Checking a signature needs JavaScript turned on. The check stays on this device. Nothing is sent. The guide below still explains how to tell whether a person or charity is real, and it works without JavaScript.",
    guideTitle: "How to check if a person or charity is real.",
    guide: [
      {
        title: "Why a screenshot or a DM is not enough.",
        body: "A copied profile, a screenshot, or a familiar voice can be made to look real. An AI voice clone or a deepfake can sound like someone you know. A DM can come from an account that only looks like the real one. Treat a screenshot, a forwarded message, or a voice note as a claim, not as proof.",
      },
      {
        title: "How a signature works.",
        body: "A signature is like a wax seal on a letter. The seal is tied to the exact words and to one wallet. If even one letter changes, the seal no longer matches. Anyone can check the seal without holding the key. The seal shows which wallet signed. It does not, by itself, show that the wallet belongs to the person named in the message.",
      },
    ],
    checklistTitle: "A calm checklist.",
    checklist: [
      "**Open the official site from your own bookmark, or by typing the address yourself.**",
      "**Copy the published wallet address from that site, not from the DM or the post that asked you to trust it.**",
      "Compare the address character by character.",
      "Today's signatures use math that a future quantum computer could break. Post-quantum upgrades matter so signatures can stay trustworthy over the long term. A real upgrade is announced ahead of time. It does not arrive as a surprise message.",
    ],
  },
};

// Article bodies are assigned below so the helpers stay readable.
en.faq = {
  metaTitle: "FAQ",
  metaDescription:
    "Plain answers about passkeys, deploying before you fund, hardware wallets, and keys that can be visible outside Ethereum and Base.",
  title: "Questions people ask.",
  lead: "Short answers in everyday words. The technical names stay, so you can look them up. You never need a seed phrase to read this.",
  sections: [
    {
      id: "passkeys",
      title: "Do passkeys or smart wallets make me quantum-safe?",
      blocks: [
        p("No. They can be a good idea for other reasons. They do not switch your account to post-quantum signatures."),
        h3("What a passkey actually is."),
        p("Passkeys use WebAuthn, which usually signs with ES256: ECDSA on the P-256 curve (also called secp256r1). On 30 December 2026, NIST marked P-256 as deprecated and said systems that follow its rules should stop making new P-256 signatures after 31 December 2027 ([NIST timeline](https://csrc.nist.gov/projects/crypto-transitions/timelines)). P-256 is not one of the post-quantum standards (FIPS 203, 204, and 205). Your passkey wallet still works today, and you do not need to do anything right now. Watch for your wallet's own upgrade plans."),
        p("[RIP-7212](https://github.com/ethereum/RIPs/blob/master/RIPS/rip-7212.md) adds a precompile so the network can check secp256r1 signatures more cheaply. A cheaper check is not a new kind of signature."),
        h3("Smart wallets."),
        p("A smart wallet is a contract. Coinbase’s smart-wallet code treats passkey owners as 64-byte public keys, and Ethereum-address owners as ordinary secp256k1 keys. Either way, the signature family is the one quantum computers are expected to threaten. Upgradeability (UUPS or similar) means the owners can change the program later. It does not mean a post-quantum program is available today."),
        p("Safe lets current owners replace owners, when the Safe’s rules say they may. That is useful. It is not a quantum migration."),
        p("Safe Labs announced on 23 December 2026, in [its post-quantum note](https://safe.global/pq), that it plans to add post-quantum protection to existing Safe accounts in 2027, starting with an optional post-quantum co-signer (an extra signer that uses a quantum-resistant key). The address, owners, and signing devices stay the same. You do not need to move assets today."),
        good("A passkey can still be worth having, because it avoids typing a seed phrase into a phishing page. That problem is today’s theft, not a quantum computer."),
      ],
    },
    {
      id: "deploy-first",
      title: "Why do people say to deploy before you fund?",
      blocks: [
        p("CREATE2 (EIP-1014) lets you know a contract’s address before the contract exists. The address comes from a hash. If a later computer could find a different setup that lands on the same address, someone else could deploy there first."),
        p("That risk is not Shor’s algorithm, and it is not an emergency. Finding a collision is a quadratic search, not an instant break. Classical computers already face a huge search (on the order of 2^80). A quantum computer would make the search smaller, not free."),
        p("Vitalik Buterin wrote about this in 2021 as a long-term concern for address collision resistance, and the question is still discussed as a 100-year design issue. Read [the 2021 note](https://ethresear.ch/t/what-would-break-if-we-lose-address-collision-resistance/11356) and [the later research thread](https://ethresear.ch/t/sha3-384-vs-shake256-384-and-40b-vs-48b-for-100-year-ethereum-state-trees-sponge-cliffs-evm-spill-and-benchmarks/26397)."),
        p("The quick check’s eth_getCode call only says whether code is already at an address. It cannot tell you the address is reserved for you."),
        good("If you plan to use a new contract account, deploying it before you send funds is a calm precaution. It is not something to do at 2 a.m. because of a message."),
      ],
    },
    {
      id: "hardware",
      title: "Does a hardware wallet protect me from quantum computers?",
      blocks: [
        p("Not today. A hardware wallet keeps a key offline, which helps against theft and malware. The key is still a today’s-math key. The coins live on chains that have not moved to post-quantum accounts."),
        p("When networks support quantum-safe accounts, moving will likely mean two steps: a firmware or app update from the vendor, and a new account type the chain actually accepts. Both are plans until those updates and the network changes exist. Do not treat a product announcement as a finished migration."),
        p("Ethereum is planning an upgrade called Bogotá, aimed at around March or April 2027 and not live yet, so you can keep your exact same wallet address and everything in it, and switch to a quantum-resistant lock in one single step instead of moving everything out. You do not need to do anything today: plan to switch in your wallet app once it is ready, before old locks become weak."),
        h3("What the vendors have actually published."),
        p("Check claims like these only on the vendor’s own site, opened from a bookmark or typed by you. A post, email, or “updated firmware” from anywhere else is not that source."),
        ul([
          "**Trezor, about the Safe 7.** Trezor says this model uses post-quantum signatures for the device itself: SLH-DSA-128 ([NIST FIPS 205](https://csrc.nist.gov/pubs/fips/205/final)) to verify firmware at boot, and ML-DSA-44 ([NIST FIPS 204](https://csrc.nist.gov/pubs/fips/204/final)) for a device certificate. Trezor’s own guide says a quantum-ready device **does not protect your assets from quantum computers at this time**, because the blockchains have not upgraded, and that the device is not guaranteed to support every future standard. Read [“What does quantum-ready mean?”](https://trezor.io/guides/trezor-devices/trezor-fundamentals/what-does-quantum-ready-mean) and [their note on those algorithm choices](https://trezor.io/guides/trezor-devices/trezor-safe-7/going-quantum-our-choices-for-trezor-safe-7-s-quantum-readiness). This is a description of what they published, not a recommendation to buy anything.",
          "**Ledger.** In a December 2026 post, Ledger describes preparation, not a completed switch for your coins. They say current devices have no post-quantum accelerator in the secure element, that ML-KEM and ML-DSA exist as experimental building blocks in their SDK, and that a later product (Ledger Atom) is planned for 2027 with hardware support. Those dates are the vendor’s targets. See [“What Ledger is doing to prepare”](https://www.ledger.com/blog-preparing-post-quantum-cryptography).",
        ]),
        danger("**Never type a seed phrase into a website, including this one.** A real vendor update does not ask for your seed phrase in a browser, an email, or a chat. Beware of fake “quantum upgrade” firmware, apps, and messages. If someone rushes you, it is the scam described in the [safety guide](/safety/), wearing a new headline."),
        h3("Using a hardware wallet with a smart wallet."),
        p("A hardware wallet can be one signer on a smart wallet such as a Safe. The device holds that signer’s key. The smart wallet’s program decides how many signers must agree, and — when the account allows it — owners can be changed later without moving the funds. You still run the [quick check](/) on each signer address. The hardware device does not make an exposed signer key quantum-safe, and the smart wallet does not either, until its signature rules actually change."),
      ],
    },
    {
      id: "elsewhere",
      title: "Could my key be visible somewhere else?",
      blocks: [
        p("The quick check only looks at two networks: Ethereum and Base."),
        p("If it says your key is not visible, this address has not sent a transaction on those two. The check does not look at every place this wallet may have been used. That is okay. **Exposed does not mean broken.** There is no rush."),
        p("Think of your address as a mailbox number. People can see the number. The key that opens the mailbox stays hidden until you use the wallet in a way that shows the key. Sending on Ethereum or Base is one way. It is not the only way."),
        h3("Other networks."),
        p("The same wallet address often works on other networks too. Examples are Arbitrum, Optimism, Polygon, BNB Chain, and Avalanche. If you sent a transaction on one of those, the key is already visible. That is normal for a wallet you have used. Nothing is in danger."),
        h3("Messages and approvals you signed."),
        p("Signing can show the key too, even if you never sent a transaction. A signature is like a stamp with your name pressed into it. Anyone who has that stamp can work out the public key. [Ethereum’s account guide](https://ethereum.org/developers/docs/accounts/) says other people can take a signature and derive the public key from it. That does not let them take your funds today."),
        p("On the network, a tool named [ecrecover](https://docs.soliditylang.org/en/latest/units-and-global-variables.html#mathematical-and-cryptographic-functions) uses the signature to recover the address that belongs to that public key."),
        p("You might have signed without noticing. Common examples:"),
        ul([
          "Logging in with “Sign in with Ethereum.” That is a signed message, described in [EIP-4361](https://eips.ethereum.org/EIPS/eip-4361).",
          "Approving a token with a signed “permit” ([EIP-2612](https://eips.ethereum.org/EIPS/eip-2612)). The permit uses the token’s own counter, not the “transactions sent” counter this check reads. Someone else can submit it. Your address can still look unused.",
          "A Permit2 signature. [Permit2](https://developers.uniswap.org/docs/protocols/permit2/overview) is a contract many apps use so you can approve spending with a signature. That signature can show the key, even before anyone uses it on a network.",
        ]),
        good("You do not need to remember these names. If this wallet has signed something, or has been used on another network, the key may already be visible. That is okay. Nothing is in danger, and there is no rush. This site will never ask for your seed phrase or private key. You do not need either one to learn this."),
      ],
    },
    {
      title: "Where to go next.",
      blocks: [
        ul([
          "[Check an address](/) — read-only, on Ethereum and Base only. A quiet result there does not cover every network.",
          "[Habits for the wait](/paths/keep-me-safe/) — including deploying before you fund.",
          "[Safety guide](/safety/) — how to tell a real migration from a fake one.",
        ]),
      ],
    },
  ],
};

en.about = {
  metaTitle: "About",
  metaDescription:
    "Why Quantum leap exists, what this early version does, and the official sources it points to.",
  title: "About.",
  lead: "Quantum leap is a free, open-source guide. It helps you look at a public address and understand the wait for quantum-safe accounts. It is not a company, and it does not hold funds.",
  sections: [
    {
      title: "What we believe.",
      blocks: [
        ul([
          "People deserve a plain explanation, even if they have never used crypto.",
          "Exposed does not mean broken. There is no rush.",
          "A tool that asks for your seed phrase is not helping you.",
          "Official sources should be easy to find.",
        ]),
      ],
    },
    {
      title: "Why it matters.",
      blocks: [
        p("The signatures that protect Ethereum and Base today are not post-quantum. A cryptographically relevant quantum computer is a future risk, not a present one. Getting ready means learning what is public, what is not, and how to ignore a fake upgrade."),
      ],
    },
    {
      title: "Official sources.",
      blocks: [
        ul([
          "[Base](https://base.org)",
          "[Ethereum Foundation roadmap](https://ethereum.org/roadmap/) and [blog](https://blog.ethereum.org)",
          "[Safe](https://safe.global)",
          "[FIPS 203](https://csrc.nist.gov/pubs/fips/203/final), [FIPS 204](https://csrc.nist.gov/pubs/fips/204/final), and [FIPS 205](https://csrc.nist.gov/pubs/fips/205/final)",
        ]),
      ],
    },
    {
      title: "What this early version includes.",
      blocks: [
        ul([
          "A read-only quick check on Ethereum and Base. It cannot see every network or every signature.",
          "A page of habits for the wait, a safety guide, and this FAQ.",
          "A walk-through you can leave and come back to.",
          "A questions and answers page that links to the community forum.",
          "The same pages in eight languages. Every language except English is still a draft.",
        ]),
      ],
    },
    {
      title: "Disclaimer.",
      blocks: [
        p("This site is not financial, legal, or security advice. It is open source under the [MIT license](/license/). **We will never ask for your seed phrase or private key, and we never hold your funds.**"),
      ],
    },
  ],
};

en.keep = {
  metaTitle: "Habits for the wait",
  metaDescription:
    "Calm habits while you wait for quantum-safe accounts: one-send addresses, not reusing a key, smart wallets, deploying before you fund, and scams.",
  title: "Habits for the wait.",
  lead: "You do not need a new product today. These are habits, not a migration.",
  banner: "Available now. Nothing on this page moves funds or connects a wallet.",
  bannerTone: "live",
  sections: [
    {
      title: "1. Prefer a one-send address when you can.",
      blocks: [
        p("If an address has never sent a transaction, its public key is still hidden on that network. A receiving address can stay that way until it sends."),
        p("The quick check only looks at Ethereum and Base. A send on another network, or a signature, can show the key even when those two look quiet. That is okay. Exposed does not mean broken."),
      ],
    },
    {
      title: "2. Don’t reuse one key everywhere.",
      blocks: [
        p("A key that has signed on many networks is visible on many networks. Using a fresh address for a new purpose keeps that new address quiet until you choose to use it."),
      ],
    },
    {
      title: "3. A Safe or a passkey is not a quantum shield.",
      blocks: [
        p("A Safe can require more than one owner, and owners can be changed later when the rules allow it. A passkey can stop you from typing a seed phrase into a fake site. Both are about today’s risks."),
        p("Neither one uses a post-quantum signature. [Read the FAQ](/faq/#passkeys)."),
        p("Safe Labs announced on 23 December 2026, in [its post-quantum note](https://safe.global/pq), that it plans to add post-quantum protection to existing Safe accounts in 2027, starting with an optional post-quantum co-signer (an extra signer that uses a quantum-resistant key). The address, owners, and signing devices stay the same. You do not need to move assets today."),
      ],
    },
    {
      id: "deploy-first",
      title: "4. Deploy a new contract before you fund it.",
      blocks: [
        p("If you are creating a contract account, deploy it first, then send funds. The address of a CREATE2 contract is a hash. Putting code there before the money arrives is a long-term precaution against a future collision, not an emergency."),
        p("This is the concern Vitalik Buterin described in [2021](https://ethresear.ch/t/what-would-break-if-we-lose-address-collision-resistance/11356). It is still a research question, including in [this later thread](https://ethresear.ch/t/sha3-384-vs-shake256-384-and-40b-vs-48b-for-100-year-ethereum-state-trees-sponge-cliffs-evm-spill-and-benchmarks/26397). [More in the FAQ](/faq/#deploy-first)."),
      ],
    },
    {
      title: "5. Treat urgency as a scam signal.",
      blocks: [
        p("Nobody legitimate needs your seed phrase to “quantum-proof” a wallet. If a message rushes you, stop and read the [safety guide](/safety/). If you trade stocks, currency, or memecoins, or you send payments for a business, the [field guide](/field-guide/) has plain notes for that."),
      ],
    },
    {
      title: "6. Where news will show up.",
      blocks: [
        p("This site does not email you and does not track you. Check back here, or watch the public repository."),
        p("Ethereum is planning an upgrade called Bogotá, aimed at around March or April 2027 and not live yet, so you can keep your exact same wallet address and everything in it, and switch to a quantum-resistant lock in one single step instead of moving everything out. You do not need to do anything today: plan to switch in your wallet app once it is ready, before old locks become weak."),
        signup,
      ],
    },
  ],
};

en.soon.doItMyself = {
  metaTitle: "Do it myself",
  metaDescription:
    "A calm checklist for getting ready on your own. Nothing moves, and nobody needs your recovery words.",
  title: "Do it myself.",
  lead: "This path is for you if you are comfortable doing the steps alone. Nothing here moves money. Exposed does not mean broken.",
  banner:
    "Available now. It explains what will change and what to do meanwhile. It does not connect a wallet or move funds.",
  bannerTone: "live",
  sections: [
    {
      id: "need",
      title: "What you need.",
      blocks: [
        ul([
          "A public address you want to look at. Not your recovery words.",
          "The name of each wallet you use, and which networks it touches.",
          "A bookmark for each wallet’s own app or site, the one you already open yourself.",
        ]),
      ],
    },
    {
      id: "time",
      title: "About how long.",
      blocks: [
        p("About 20 minutes to write the list. The later move, when a real option exists, is another day. There is no rush, and nobody needs to move money today."),
      ],
    },
    {
      id: "steps",
      title: "The steps.",
      blocks: [
        ol([
          "Check your address with the [quick check](/). Write down the result in your own words. A visible key is not an emergency.",
          "Write down which wallets you use, and which networks they touch. Keep that list away from your recovery words.",
          "Keep your recovery words offline and private. **Do not type them into a website, including this one.** Do not read them to anyone.",
          "Watch for official updates from your wallet and from the network. Check this site too. Official news does not arrive as a surprise message.",
          "When a real quantum-safe option exists, move calmly in your wallet’s own app. Never through a link someone sends you. You can wait.",
        ]),
        p("Ethereum is planning an upgrade called Bogotá, aimed at around March or April 2027, with details still being finalized, and it is not live yet. The goal is that you can keep your exact same wallet address and everything in it, and switch to a stronger quantum-resistant lock in one single step, instead of moving everything to a new wallet. In that one step, your old lock is turned off for good, and if anything goes wrong it cancels cleanly so you cannot get locked out. You do not need to do anything today: plan to upgrade in your wallet app when it is ready, before old locks become weak."),
        curious(
          "Today’s wallets sign with elliptic-curve math, often called ECDSA. Post-quantum signatures are a different family. NIST has published FIPS 203, 204, and 205 for that family. Your wallet does not use them yet. [Base’s December 2026 note](https://www.base.org/blog/post-quantum-roadmap) says Base is targeting the first quarter of 2027 for post-quantum signatures and account migration, and the first half of 2027 for the rest of its stack. Those are targets. The detailed spec was not published in that note. On 29 December 2026, at [All Core Devs Execution #252](https://forkcast.org/calls/acde/252/), Ethereum core developers split Hegotá. Post-quantum validator key registration ([EIP-8483](https://eips.ethereum.org/EIPS/eip-8483)) moves to Heze and a separate, still unnamed execution companion fork, ahead of Izar. Bogotá is a later fork that will carry Frame transactions ([EIP-8141](https://eips.ethereum.org/EIPS/eip-8141)), plus EIP-7851 and EIP-8151, which help retire old account keys. Ansgar Dietrichs said Bogotá still aims for the end of Q1 or early Q2 2027. That is a target one core developer gave, not a confirmed schedule. The Ethereum Foundation’s 8 December 2026 statement that Hegotá would reach mainnet in Q1 2027 predates the split. Heze, Izar, and Bogotá have no confirmed mainnet dates. The default account design and the full Bogotá specification freeze are still open. See the [post-quantum FAQ](https://pq.ethereum.org/faq) and the [29 December updates](https://pq.ethereum.org/updates). A 21 December 2026 research note describes the planned switch in more detail: the same address can stay, the planned post-quantum key is called leanSPHINCS, the old key and the new key both sign the one transaction, the old ECDSA key is then turned off, and a failure rolls the step back. Early leanSPHINCS signatures are about 6.7 kB, until a later block-level compression. The old key authorizes the switch. This site will update when the plans settle.",
        ),
      ],
    },
    {
      id: "watch",
      title: "What to watch out for.",
      blocks: [
        danger(
          "**Nobody legitimate will message you to “upgrade” your wallet. Nobody legitimate will ask for your recovery words or your private key.**",
        ),
        ul([
          "A countdown, or “your funds will be frozen tonight.”",
          "A link in a chat, an email, or a text.",
          "**Someone who wants to screen-share or control your device.**",
        ]),
        p("Close it. Open your wallet the way you usually do. The [safety guide](/safety/) says more. The [field guide](/field-guide/) covers AI tools, stocks, currency payments, and memecoins."),
      ],
    },
  ],
};

en.soon.bring = {
  metaTitle: "Bring someone I trust",
  metaDescription:
    "How to sit with a family member or a friend and get ready together, without handing over recovery words.",
  title: "Bring someone I trust.",
  lead: "This path is for you if you want a family member or a friend beside you. They help you read. They never need your secrets. You stay in control.",
  banner:
    "Available now. It explains how to read together. It does not set up a shared wallet, and the helper never needs your recovery words.",
  bannerTone: "live",
  copyLabel: "Copy the link to this page",
  copiedLabel: "Link copied",
  copyFailed: "Copy did not work. Copy the address from the bar yourself.",
  printLabel: "Print this list",
  sections: [
    {
      id: "need",
      title: "What you need.",
      blocks: [
        ul([
          "A person you already know and trust.",
          "Your own phone or computer. Not theirs.",
          "This page, opened by you.",
        ]),
      ],
    },
    {
      id: "time",
      title: "About how long.",
      blocks: [
        p("One calm sitting, about 30 to 45 minutes. You can stop and finish another day. Nobody needs to move money today."),
      ],
    },
    {
      id: "share",
      title: "Share this site.",
      blocks: [
        p("Copy the link and send it yourself, from your own message. Do not use a link a stranger sent you. Copying a link does not track anyone."),
        copyLink,
      ],
    },
    {
      id: "steps",
      title: "Sit together.",
      blocks: [
        ol([
          "Read the safety banner at the top out loud. Both of you.",
          "Run the [quick check](/) on a public address, on your device. Your helper can look. They do not type secrets.",
          "Make a short list of the wallets you use. Leave the recovery words where they already are. Do not read them aloud.",
          "Agree who will check this site later for updates. Checking is not the same as moving money.",
          "Stop if anything feels rushed. You can close the page and come back.",
        ]),
      ],
    },
    {
      id: "rules",
      title: "Safety rules for both of you.",
      blocks: [
        danger(
          "**The helper never needs your recovery words or your private key.** You stay in control. Do this on your own device. Stop if anything feels rushed.",
        ),
        ul([
          "The helper does not install software for you from a message.",
          "**The helper does not ask you to screen-share your wallet.**",
          "If a third person messages either of you to “finish the upgrade,” ignore them.",
          "If either of you uses an AI tool or trades, read the [field guide](/field-guide/) together. It never asks for recovery words.",
        ]),
      ],
    },
    {
      id: "talk",
      title: "Read this together.",
      blocks: [
        p("A short list you can print or read aloud. It is a conversation starter, not a form to fill in."),
        ol([
          "What is a public address, and why are we leaving the recovery words closed?",
          "Exposed does not mean broken. There is no rush.",
          "Which wallets do we use, in plain names?",
          "Who will watch this site for news?",
          "If someone rushes us, we stop and open the wallet the usual way.",
        ]),
        printList,
        curious(
          "A person who can approve a shared account is sometimes called a signer. This page is not asking you to add one today. It is only a way to read together.",
        ),
      ],
    },
  ],
};

en.soon.org = {
  metaTitle: "For organizations",
  metaDescription:
    "A calm planning list for teams that share funds. It does not pick a product or move money.",
  title: "For organizations.",
  lead: "For a nonprofit, a DAO, a small business, or a team that holds funds together. This is a planning page. It does not move money, and it does not name one product as the answer.",
  banner:
    "Available now. It explains what a team can plan. It does not scan accounts, connect a wallet, or move funds.",
  bannerTone: "live",
  sections: [
    {
      id: "need",
      title: "What you need.",
      blocks: [
        ul([
          "A list of the wallets the team uses.",
          "The names of the people who can approve a payment. Not their secrets.",
          "One person who will watch for official news.",
        ]),
      ],
    },
    {
      id: "time",
      title: "About how long.",
      blocks: [
        p("A first meeting of about an hour. A rehearsal later, on a day with no deadline. Nobody needs to move money today."),
      ],
    },
    {
      id: "steps",
      title: "The steps.",
      blocks: [
        ol([
          "List the wallets and the networks. Write who can move funds from each one. **Do not collect recovery words.**",
          "Where several people must agree, prefer a shared account. A multisig is one kind: several people sign, and no one person holds the only key.",
          "Plan a rehearsal. Walk through the steps on a practice network, or with an amount the team can afford to lose. Do it on a calm day, not during a scare.",
          "Assign who watches for updates from the networks you use, and from this site. They share what they find in an ordinary meeting.",
          "Write a calm plan for the day real post-quantum options exist: who decides, who signs, which official app you will open, and how you will ignore surprise messages.",
        ]),
        curious(
          "Safe is one example of a shared account, not the only one. Safe contracts version 1.5.0 is a current version of that software ([Safe’s release](https://github.com/safe-fndn/safe-smart-account/releases/tag/v1.5.0)). It still uses today’s signatures. It is not post-quantum. [Base’s December 2026 note](https://www.base.org/blog/post-quantum-roadmap) targets the first quarter of 2027 for post-quantum signatures and account migration on Base, and the first half of 2027 for the rest of Base’s stack. On 29 December 2026, at [All Core Devs Execution #252](https://forkcast.org/calls/acde/252/), Ethereum core developers split Hegotá. Post-quantum validator key registration ([EIP-8483](https://eips.ethereum.org/EIPS/eip-8483)) moves to Heze and a separate, still unnamed execution companion fork, ahead of Izar. Bogotá is a later fork that will carry Frame transactions ([EIP-8141](https://eips.ethereum.org/EIPS/eip-8141)), plus EIP-7851 and EIP-8151, which help retire old account keys. Ansgar Dietrichs said Bogotá still aims for the end of Q1 or early Q2 2027. That is a target one core developer gave, not a confirmed schedule. The Ethereum Foundation’s 8 December 2026 statement that Hegotá would reach mainnet in Q1 2027 predates the split. Heze, Izar, and Bogotá have no confirmed mainnet dates. The default account design and the full Bogotá specification freeze are still open. See the [post-quantum FAQ](https://pq.ethereum.org/faq) and the [29 December updates](https://pq.ethereum.org/updates). This site will update when the plans settle.",
        ),
        p("Safe Labs announced on 23 December 2026, in [its post-quantum note](https://safe.global/pq), that it plans to add post-quantum protection to existing Safe accounts in 2027, starting with an optional post-quantum co-signer (an extra signer that uses a quantum-resistant key). The address, owners, and signing devices stay the same. You do not need to move assets today."),
      ],
    },
    {
      id: "watch",
      title: "What to watch out for.",
      blocks: [
        ul([
          "A vendor who says the team must migrate this week.",
          "Anyone who asks a signer for recovery words “to set up the new account.”",
          "A claim that a smarter wallet is already quantum-safe. Today’s smart accounts still use today’s math.",
          "For app, wallet, and payment teams: under Bogotá’s EIP-8151, once an account retires its old key, signature checks that rely only on ecRecover can stop working for that account. That includes older token permit and payment signatures such as ERC-2612 and ERC-3009 (such as USDC). **Plan to support contract signature checks, called EIP-1271, as well.**",
          "For app, wallet, and payment teams: Ethereum is planning a Bogotá upgrade, aimed at around March or April 2027 and not live yet, so an ordinary wallet can keep the same address and switch in one step. Bogotá is planned to carry Frame transactions from EIP-8141, plus EIP-7851 and EIP-8151, which help retire old account keys. A shared Keystore (EIP-8571) and a default account design at 0x8141 are still open proposals, not settled parts of the upgrade. VOUCH (EIP-8565) was chosen for devnet testing and is not scheduled for Bogotá. Older contracts that check signatures only with ecRecover still need EIP-8151 and ERC-1271. The default account design and the full Bogotá specification freeze are still open. Heze, Izar, and Bogotá have no confirmed mainnet dates.",
        ]),
        p("Read the [safety guide](/safety/) and the [FAQ on passkeys](/faq/#passkeys) before the team signs anything new. For business payments, vendor notes, and treasury habits, read the [field guide](/field-guide/)."),
      ],
    },
  ],
};

export type Messages = typeof en;
