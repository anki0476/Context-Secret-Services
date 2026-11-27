// Case 001 — The Comeback Cake. Everything the engine needs to tell this story.
import {evidenceArtwork} from './artwork.js';

const clues = [
 {id:'receipt',name:'The original receipt',short:'Receipt',symbol:'▤',category:'DOCUMENT · BAKERY RECEIPT',description:'The bakery invoice is still clipped to the delivery trolley. The cake was ordered before anyone knew there would be a comeback.',quote:'“Farewell cake · GOOD RIDDANCE · Ordered 17 Nov · Paid in full.”',thought:'The icing belongs to last week’s farewell, not today’s return.',art:'receipt',material:'paper'},
 {id:'phone',name:'A very last-minute return',short:'Message',symbol:'▯',category:'MESSAGE · OFFICE GROUP CHAT',description:'An unlocked work phone sits beside the drinks. The office manager’s messages tell a different story from the photograph.',quote:'“He’s back. Reception at six. No time for a new cake—use the one in cold storage. Cover the old message!”',thought:'They meant to reuse the cake, not repeat its message.',art:'phone',material:'rigid'},
 {id:'plaque',name:'The missing welcome',short:'Plaque',symbol:'✦',category:'OBJECT · DELIVERY PACKAGING',description:'Lift the tissue paper in the open delivery box. An untouched sugar plaque is tucked beneath it.',quote:'“WELCOME BACK”',thought:'The new message arrived. It just never reached the cake.',art:'plaque',material:'rigid'},
 {id:'crate',name:'Seven days on ice',short:'Storage',symbol:'▧',category:'LABEL · COLD-STORAGE CRATE',description:'A cooler beside the dessert table carries the same bakery order number as the receipt. Its storage log bridges the two parties.',quote:'“Order #0417 · Stored 17 Nov · Released 24 Nov, 17:40.”',thought:'This really is the original cake. The matching order number connects the evidence.',art:'crate',material:'paper'},
 {id:'banner',name:'A room prepared for a return',short:'Banner',symbol:'⚑',category:'SCENE · THE PART OUTSIDE THE FRAME',description:'The photograph cut off the decorations behind the camera. The room is dressed for a welcome-back celebration.',quote:'“WELCOME BACK, BOSS”',thought:'The wider scene contradicts the idea that this was a farewell party.',art:'banner',material:'rigid'}
];

const theories=[
 {id:'insult',text:'The team ordered an insulting cake for his return.',feedback:'Check the receipt: the cake was ordered a week earlier. The new welcome plaque also contradicts an intentional insult.'},
 {id:'reuse',text:'They reused his farewell cake, but forgot its new welcome plaque.',feedback:''},
 {id:'farewell',text:'The photograph is from last week’s farewell party.',feedback:'The current message and welcome-back decorations place this scene at the return celebration.'}
];

const riddle={
 title:'An old truth, a new accusation.',
 lines:[
  'I kept my word while the room changed its mind.',
  'Seven nights stood between my meaning and my audience.',
  'Another voice was meant to speak for me,',
  'but waited where no one was looking.',
  'The frame caught what I said,',
  'not why I was still saying it.',
  'What is guilty of bad timing,',
  'yet innocent of a new insult?'
 ]
};

const chiefBeats = [
  {topic:'The photograph', text:'Detective, the CEO is back—one week after being fired. In this photograph, he’s standing beside a party cake that says “GOOD RIDDANCE.” Quite the welcome.'},
  {topic:'The accusation', text:'The headline makes it look as though his staff are insulting him at his own welcome-back party. That cropped photograph is now a joke about the world’s least enthusiastic reunion.'},
  {topic:'The reaction', text:'Our fictional feed is having a field day: “Rehired the boss. Forgot to rehire the enthusiasm.” And: “That cake is saying what the staff are thinking.” These are invented reactions for this case, not real posts or news.'},
  {topic:'Your assignment', text:'Why is a farewell message at a return celebration? Find out when the cake was ordered, what changed, and what the photograph left outside its frame. Bring me evidence before you bring me a verdict.'},
  {topic:'Look around', text:'Walk with the joystick, WASD, or the arrow keys. Get close to an object, then choose Inspect—or press E. Some objects hold evidence; others don’t. Crates need several taps to open.'},
  {topic:'A different perspective', text:'Use Cat POV—or V—to see through your own eyes. Drag the scene or use I, J, K, and L to look around. Press V again for the overhead view. You can revisit the original photograph at any time.'},
  {topic:'Your tools', text:'Open Detective Tools—or press T. The detective lens gives you a one-second glimpse of clue regions. If you’re stuck, ask for a riddle. The complete written case briefing is in there too.'},
  {topic:'Build your case', text:'File the evidence you find. Open your case folder to review it, then Connect the clues when you have enough. The picture is only the beginning, Detective. Let’s find what’s missing.'}
];

export default {
  id: 'case-001',
  number: 1,
  title: 'The Comeback Cake',
  clues, theories, riddle, chiefBeats,
  correctTheory: 'reuse',
  requiredClues: ['receipt', 'phone', 'plaque'],
  missingMessage: 'Find the receipt, the message, and the missing welcome first.',
  artwork: evidenceArtwork,
  newspaper: {
    flash: 'Breaking',
    kicker: 'Cake scandal at Quay House',
    headline: 'CEO FIRED FOR PREFERRING “CHINESE” MODELS, NOW REHIRED… BUT STAFF HAD BAKED HIM A “GOOD RIDDANCE” CAKE',
    // inline pieces: {em} renders in italics
    headlineRich: ['CEO FIRED FOR PREFERRING ', {em: 'CHINESE', quoted: true}, ' MODELS, NOW REHIRED… BUT STAFF HAD BAKED HIM A “GOOD RIDDANCE” CAKE'],
    photoAlt: 'A cropped photograph of the returning CEO beside an office cake inscribed Good Riddance',
  },
  briefing: {
    heading: 'A comeback. A very bad first impression.',
    saw: 'The CEO is back, one week after being fired. In the photograph he stands beside a party cake that reads <strong>“GOOD RIDDANCE.”</strong>',
    believe: 'The headline makes it look like his staff are insulting him at his own welcome-back party.',
    feed: ['“Rehired the boss. Forgot to rehire the enthusiasm.”', '“That cake is saying what the staff are thinking.”'],
    task: 'Why is a farewell message at a return celebration? Find out when the cake was ordered, what changed, and what the photograph left outside its frame.',
  },
  result: {
    title: 'A comeback.', twist: 'A leftover cake.',
    timeline: [['17 Nov', 'Farewell cake ordered: “GOOD RIDDANCE”'], ['24 Nov', 'CEO rehired; staff told to reuse the cake'], ['18:12', 'The WELCOME BACK plaque never left its box']],
    captions: [['The frosting', 'Rehired the CEO. Forgot to update the frosting.'], ['The turnaround', 'When your career has a faster turnaround than the office catering.'], ['The budget', 'One CEO. Two parties. Absolutely no cake budget.']],
    summary: 'a reused farewell cake and a forgotten welcome-back plaque',
  },
};
