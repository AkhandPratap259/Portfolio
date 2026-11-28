/* Verified portfolio facts and source URLs. No fabricated metrics or deployment links. */
(function(){
'use strict';
const root='https://github.com/AkhandPratap259/nightmarish-casket/tree/main/';
const p=(id,name,folder,category,description,features,kind='product',tech=['MongoDB','Express.js','React.js','Node.js'])=>({id,name,folder,category,description,features,kind,tech,github:root+folder,screenshot:`assets/screenshots/${id}.webp`});
window.AK=window.AK||{};
window.AK.data={
 config:{contactEndpoint:'',productionUrl:''},
 profile:{name:'Akhand Pratap',role:'MERN Stack Developer · Full-Stack',city:'Unnao, Uttar Pradesh, India',email:'er.akhand25906@gmail.com',github:'https://github.com/AkhandPratap259',linkedin:'https://linkedin.com/in/akhand-pratap-b7611b330',resume:'assets/Akhand_Pratap_Resume.pdf',college:'Rajkiya Engineering College Azamgarh (AKTU)',trainingPlacementStart:'April 2026',repo:'https://github.com/AkhandPratap259/nightmarish-casket',summary:'I build full-stack web applications with MongoDB, Express.js, React.js and Node.js, with an interest in useful, interactive digital experiences.'},
 skills:{
  'Frontend':['HTML5','CSS3','JavaScript','React.js','Responsive Web Design','DOM Manipulation'],
  'Backend & database':['Node.js','Express.js','MongoDB','REST API Integration','SQL'],
  'Programming':['JavaScript','C++','C','Java','Python (Basic)'],
  'Libraries':['Bootstrap','Tailwind CSS (Basic)'],
  'Tools':['Git','GitHub','VS Code','Netlify','Figma (Basic)'],
  'Concepts':['UI/UX basics','Communication','Teamwork','Problem-solving']
 },
 physicsTiles:['React.js','MongoDB','Node.js','Express.js','JavaScript','HTML5','CSS3','Git','GitHub','REST APIs','Socket.io','JWT','Mongoose','Tailwind CSS','Python','SQL'],
 featured:['shopkart','chatwave','medibook','flavorforge','fairshare','orbit'],
 projects:[
  p('shopkart','ShopKart','mern-ecommerce-store','E-commerce','Full-stack e-commerce store with a complete shopping and administration flow.',['Product catalog, search and filters','Cart, mock checkout and order management','JWT and bcrypt; first account becomes admin; stock decreases after checkout'],'commerce'),
  p('chatwave','ChatWave','mern-realtime-chat','Real-time','Room-based chat with live messages and persistent conversation history.',['Socket.io real-time messaging','Online presence and typing indicators','MongoDB-backed message history'],'chat',['MongoDB','Express.js','React.js','Node.js','Socket.io']),
  p('hirehub','HireHub','mern-job-portal','Marketplace','Job portal connecting candidates with recruiter-managed listings.',['Search, filters and pagination','Candidate and recruiter roles','One application per job with application status workflow'],'work'),
  p('learnloop','LearnLoop','mern-learning-platform','Education','Learning platform where instructors publish courses and students track progress.',['Course and lesson authoring','Enrollment and lesson-level progress','No payment flow'],'education'),
  p('flowboard','FlowBoard','mern-project-workspace','Productivity','Team workspace for boards, tasks and collaboration.',['Drag-and-drop Kanban boards','Server-enforced WIP limits: In Progress 4, Review 3','Checklists, comments, activity feed and board analytics'],'board'),
  p('orbit','Orbit','mern-social-app','Social','Social platform for posts, profiles and personal feeds.',['Posts, likes and comments','Follow relationships and feed','Feed ranking based on engagement, age and follow relationships'],'social'),
  p('foodfleet','FoodFleet','mern-food-delivery','E-commerce','Food ordering flow from restaurant browsing to order updates.',['Restaurant menus and cart','Server-calculated checkout','Live order timeline with simulated delivery progression'],'food',['MongoDB','Express.js','React.js','Node.js','Socket.io']),
  p('paisapilot','PaisaPilot','mern-finance-dashboard','Finance','Personal-finance workspace for understanding budgets and spending.',['Accounts, transfers and expenses','Budgets and recurring expense tracking','Month-end forecast calculated by the server'],'finance'),
  p('resumeforge','ResumeForge','mern-resume-builder','Productivity','Resume builder with live editing and formatted templates.',['Live editor and templates','Resume checks and PDF export','Optional AI-assisted bullet improvement with a fallback'],'document'),
  p('medibook','MediBook','mern-appointment-booking','Healthcare','Appointment scheduling between patients and doctors.',['Doctor availability and generated slots','Double-booking protection','Waitlist promotion when a slot becomes available'],'health'),
  p('gatherly','Gatherly','mern-event-ticketing','Events','Event discovery and reservations with interactive ticket selection.',['Interactive seat maps and temporary holds','Mock checkout and e-ticket codes','Attendee management and check-in'],'event'),
  p('voyara','Voyara','mern-travel-planner','Travel','Collaborative trip planning and organized day-by-day itineraries.',['Day-by-day itinerary builder','Server-side overlapping activity checks','Viewer/editor permissions and budget tracking'],'travel'),
  p('nesthunt','NestHunt','mern-real-estate','Marketplace','Property discovery with saved searches and comparisons.',['Listings, filters and saved properties','Server-calculated property comparisons','Price-per-square-foot analytics and matching alerts'],'home'),
  p('bidsphere','BidSphere','mern-auction-platform','Real-time','Auction experiences with live bidding and histories.',['Real-time competing bids','Watchlist and bid history','Late bids extend the auction window'],'auction',['MongoDB','Express.js','React.js','Node.js','Socket.io']),
  p('lingualeap','LinguaLeap','mern-language-learning','Education','Language practice through lessons and progression.',['Sequential skill trees and quizzes','Vocabulary and spaced-repetition reviews','Listening exercises, streaks and leaderboard'],'language'),
  p('fundforge','FundForge','mern-crowdfunding','Finance','Campaign-based crowdfunding application with funding progress.',['Campaign creation and reward inventory','Mock pledges, not real payments','Deadline-based campaign outcomes'],'fund'),
  p('pulsefit','PulseFit','mern-fitness-tracker','Wellness','Workout tracking and training-progress dashboard.',['Set-by-set workout logging','Personal records and training volume','Progress charts and streaks'],'fitness'),
  p('tasktrove','TaskTrove','mern-services-marketplace','Marketplace','Local services discovery and provider booking.',['Provider profiles and matching','Server-checked booking overlap','Transparent provider ranking and booking prices'],'service'),
  p('fairshare','FairShare','mern-expense-splitter','Finance','Group expense tracking with simpler settlements.',['Group invitations and member roles','Server-validated equal, exact, percentage and shares splits','Greedy settlement simplification'],'expense'),
  p('flavorforge','FlavorForge','mern-recipe-platform','Lifestyle','Recipe sharing with meal planning, cooking tools and grocery organization.',['Recipe search and serving scaler','Weekly planner with aggregated grocery list','Cook Mode timers and labelled nutrition estimates'],'recipe'),
  p('shooter','Neon Space Shooter','mern-space-shooter','Game','Standalone Canvas 2D arcade space shooter, separate from the daily series.',['Escalating waves with boss encounters','Power-ups and combo scoring','Web Audio sounds and MongoDB leaderboard'],'game',['Canvas 2D','JavaScript','Web Audio API','MongoDB','Express.js','React.js','Node.js'])
 ],
 beyond:[
  {name:'AWARE',type:'Ongoing · Final-year group project',description:'AI-Based Adaptive Emergency Vehicle Corridor Management Using V2X and IoT. A proposed system for emergency-vehicle prioritisation, real-time communication with traffic infrastructure and coordinated signals.',details:'Guide: Dr. Tauseef Ahmad, Head of Department, Information Technology.',url:''},
  {name:'MED PLUS',type:'Wadhwani Ignite · Venture concept',description:'Rural-focused healthcare delivery concept connecting villagers with verified local pharmacies, prescription upload and doorstep delivery.',details:'Venture concept; public repository not provided.',url:''}
 ]
};
})();
