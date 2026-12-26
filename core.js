// GharDar core: Firebase, login, roles, shared screens. Other files add their screens to V (views) and A (actions).
import {initializeApp} from "https://www.gstatic.com/firebasejs/10.14.1/firebase-app.js";
import {getAuth,onAuthStateChanged,signInWithEmailAndPassword,createUserWithEmailAndPassword,signOut,sendPasswordResetEmail,GoogleAuthProvider,signInWithPopup,deleteUser,reauthenticateWithCredential,reauthenticateWithPopup,EmailAuthProvider} from "https://www.gstatic.com/firebasejs/10.14.1/firebase-auth.js";
import {getFirestore,collection,doc,getDoc,setDoc,updateDoc,deleteDoc,onSnapshot,query,where,getDocs,deleteField,orderBy,limit,startAfter,getCountFromServer} from "https://www.gstatic.com/firebasejs/10.14.1/firebase-firestore.js";
import {DISTRICTS,DISTRICT_NAMES,STATE,districtOfCity} from './maharashtra.js';
export {DISTRICTS,DISTRICT_NAMES,STATE,doc,setDoc,updateDoc,deleteDoc,getDoc};

const firebaseConfig={apiKey:"AIzaSyB9-vJWxNM4KB0HgL3dM06-RM1hXuKoOfk",authDomain:"rentmitra-5ec9c.firebaseapp.com",projectId:"rentmitra-5ec9c",storageBucket:"rentmitra-5ec9c.firebasestorage.app",messagingSenderId:"260561197999",appId:"1:260561197999:web:b1075edb4347f150982d5a"};
const fapp=initializeApp(firebaseConfig);
export const auth=getAuth(fapp),fdb=getFirestore(fapp);

/* ===== Small helpers ===== */
export const DAY=864e5,now=()=>Date.now();
export const uid=()=>Math.random().toString(36).slice(2,9);
export const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
export const inr=n=>'₹'+Number(n||0).toLocaleString('en-IN');
export const dt=ms=>ms?new Date(ms).toLocaleDateString('en-IN',{day:'2-digit',month:'short',year:'numeric'}):'-';
export function toast(m){const d=document.createElement('div');d.className='toast';d.textContent=m;document.body.appendChild(d);setTimeout(()=>d.remove(),2600)}
export const V={},A={},F={},CH={};

/* ===== Language (Marathi / English). Keys are the English text. ===== */
const MR={'Log in to contact':'संपर्कासाठी लॉगिन करा','Last updated':'शेवटचा बदल','Yesterday':'काल','days ago':'दिवसांपूर्वी','Walk-in':'थेट आलेले','Add walk-in patient':'थेट आलेला रुग्ण नोंदवा','Mobile number (optional)':'मोबाईल नंबर (ऐच्छिक)','Give token':'टोकन द्या','Save booking timings first':'आधी बुकिंगची वेळ सेव्ह करा','No free token left today':'आज टोकन शिल्लक नाही','Now serving':'आता सुरू असलेले टोकन','Patients waiting':'वाट पाहणारे रुग्ण','Previous':'मागचा','Next patient':'पुढचा रुग्ण','No more patients':'आणखी रुग्ण नाहीत','Queue has not started':'रांग अजून सुरू झालेली नाही','Your token':'तुमचे टोकन','It is your turn':'तुमचा नंबर आला आहे','Your token has passed. Please ask at the desk':'तुमचा नंबर होऊन गेला आहे. काउंटरवर विचारा','Patients ahead of you':'तुमच्या आधीचे रुग्ण','Home':'मुख्य','Appointment':'अपॉइंटमेंट','Photos':'फोटो','Contact':'संपर्क','Log in to call':'फोन करण्यासाठी Login करा','Share my page':'माझं पान पाठवा','Patient name':'रुग्णाचं नाव','Age':'वय','Gender':'लिंग','Male':'पुरुष','Female':'स्त्री','Village / town':'गाव / शहर','Visit type':'भेटीचा प्रकार','New patient':'नवीन रुग्ण','Follow-up':'पुन्हा तपासणी','Problem / reason':'त्रास / कारण','These details are shared only with this hospital or clinic':'ही माहिती फक्त या हॉस्पिटल / क्लिनिकला दिसेल','Please fill age, gender and village':'वय, लिंग आणि गाव भरा','Send details on WhatsApp':'WhatsApp वर माहिती पाठवा','New booking':'नवीन बुकिंग','Total bookings':'एकूण बुकिंग','Print / Save PDF':'प्रिंट / PDF','Share list':'यादी पाठवा','yrs':'वर्षे','Time':'वेळ','Experience':'अनुभव','Address':'पत्ता','Take bookings in GharDar':'GharDar वर बुकिंग घ्या','Morning from':'सकाळी पासून','Morning to':'सकाळी पर्यंत','Evening from':'संध्याकाळी पासून','Evening to':'संध्याकाळी पर्यंत','Minutes per slot':'एका slot ची मिनिटे','Tables per slot':'एका slot मधील टेबल','Patients per slot':'एका slot मधील पेशंट','Save booking timings':'बुकिंगची वेळ सेव्ह करा','Token':'टोकन','people':'जण','Cancel booking':'बुकिंग रद्द करा','Book a table':'टेबल बुक करा','Book an appointment':'अपॉइंटमेंट घ्या','Booking timings':'बुकिंगची वेळ','Upcoming bookings':'येणारी बुकिंग','No bookings yet':'अजून बुकिंग नाही','left':'शिल्लक','Booking date':'बुकिंगची तारीख','You already have a booking on this day':'या दिवसाचे तुमचे बुकिंग आधीच आहे','No free slots on this day':'या दिवशी वेळ शिल्लक नाही','Time slot':'वेळ निवडा','Your name':'तुमचे नाव','Number of people':'किती लोक','Get token':'टोकन घ्या','Booking is not available right now':'बुकिंग सध्या उपलब्ध नाही','Please check the timings':'वेळ तपासा','Booking timings saved':'बुकिंगची वेळ सेव्ह झाली','Could not save':'सेव्ह करता आले नाही','Please fill name and 10 digit mobile':'नाव आणि 10 अंकी मोबाईल भरा','Your token number is':'तुमचा टोकन नंबर','Booking failed. Please choose another slot':'बुकिंग झाले नाही. दुसरी वेळ निवडा','Cancel this booking?':'हे बुकिंग रद्द करायचे?','Booking cancelled':'बुकिंग रद्द झाले','Could not cancel':'रद्द करता आले नाही','All listings shown':'सर्व listings दाखवून झाल्या','Home':'मुख्यपृष्ठ','Search':'शोधा','Favourites':'आवडते','Enquiries':'चौकशी','Profile':'प्रोफाइल','Dashboard':'डॅशबोर्ड','My Listings':'माझ्या जाहिराती','Add Property':'जाहिरात टाका',
'My Space':'माझी जागा','Member':'सभासद','List your home or service':'तुमचं घर किंवा सेवा टाका','Enquiries on my listings':'माझ्या जाहिरातींवरील चौकशी','Namaskar! What do you need?':'नमस्कार! तुम्हाला काय हवं आहे?','Find Your Space. Rent With Confidence.':'भाड्याचं घर आणि विश्वासू सेवा, एकाच ठिकाणी','Log in':'लॉगिन','Register':'नोंदणी','Log out':'बाहेर पडा','Full name':'नाव','Mobile number':'मोबाइल नंबर','Enter the OTP sent by SMS':'SMS वर आलेला OTP लिहा','OTP sent. Type it and tap Register again':'OTP पाठवला. तो लिहा आणि पुन्हा नोंदणी दाबा','Wait 1 minute, then try again':'1 मिनिट थांबा, मग पुन्हा प्रयत्न करा','OTP limit reached for today':'आजची OTP मर्यादा संपली','Wrong OTP':'OTP चुकीचा आहे','OTP expired. Tap Register for a new one':'OTP ची मुदत संपली. नवीन OTP साठी नोंदणी दाबा','Too many wrong tries. Try after 5 minutes':'खूप वेळा चुकीचा OTP. 5 मिनिटांनी प्रयत्न करा','SMS could not be sent':'SMS पाठवता आला नाही','Could not verify. Try again':'पडताळणी झाली नाही. पुन्हा प्रयत्न करा','Email':'ईमेल','Password':'पासवर्ड',
'Customer login':'ग्राहक लॉगिन','Owner login':'मालक लॉगिन','Founder / Admin login':'संस्थापक / ॲडमिन लॉगिन','District':'जिल्हा','City':'शहर','Location / area':'भाग / परिसर','Property type':'प्रकार','Min rent':'किमान भाडे','Max rent':'कमाल भाडे',
'Max deposit':'कमाल डिपॉझिट','All':'सर्व','Rent / month':'भाडे/महिना','Deposit':'डिपॉझिट','Call':'कॉल करा','WhatsApp':'WhatsApp','Send enquiry':'चौकशी पाठवा','Save':'जतन करा','Edit':'बदला','Delete':'काढून टाका',
'Featured':'फीचर्ड','Pending':'तपासणी बाकी','Approved':'मंजूर','Rejected':'नामंजूर','Suspended':'निलंबित','Expired':'मुदत संपली','Available':'उपलब्ध','Rented out':'भाड्याने गेले','No properties found':'काही सापडले नाही',
'Title':'शीर्षक','Description':'माहिती','Full address':'पूर्ण पत्ता','Bathrooms':'बाथरूम','Furnishing':'फर्निचर','Preference':'प्राधान्य','Parking':'पार्किंग','Photos':'फोटो','Latest listings':'नवीन जाहिराती','Notifications':'सूचना',
'About us':'आमच्याबद्दल','Find by type':'प्रकारानुसार शोधा','Homes for rent':'घर भाड्याने','PG and hostels':'PG आणि हॉस्टेल','Shops and offices':'दुकान आणि ऑफिस','For sale':'विक्रीसाठी','Theme':'थीम','Auto':'आपोआप','Light':'हलका','Dark':'गडद','Need Any Service?':'कोणती सेवा हवी?','Get it done easily!':'सोप्या पद्धतीने काम करा','Post Request':'विनंती पोस्ट करा','Contact us':'संपर्क','Help and support':'मदत','Privacy and terms':'गोपनीयता आणि अटी','Language':'भाषा','Plans and payments':'प्लॅन आणि पेमेंट','Report listing':'तक्रार करा','Verified owner':'पडताळलेला मालक','Views':'व्ह्यूज','Renew':'मुदत वाढवा','Expires on':'मुदत संपते',
'Offers':'ऑफर्स','Your message':'तुमचा संदेश','E-paper':'ई-पेपर','Read the newspaper online':'वर्तमानपत्र ऑनलाईन वाचा','Famous for':'प्रसिद्ध आहे','Show on map':'नकाशावर पाहा','This information is from public sources. Check timings and addresses before you visit.':'ही माहिती सार्वजनिक स्रोतांवरून घेतली आहे. भेटीपूर्वी वेळा आणि पत्ते तपासा.','Welcome back':'पुन्हा स्वागत आहे','Log in to post, enquire and chat.':'जाहिरात द्या, चौकशी करा आणि चॅट करा.','or':'किंवा','New here?':'नवीन आहात?','Continue with Google':'Google ने पुढे चला','Only the Founder and admins can log in here.':'इथे फक्त Founder आणि admin login करू शकतात.','Admin accounts are created only by the Founder. There is no public admin registration.':'Admin खाती फक्त Founder तयार करतात. सार्वजनिक admin नोंदणी नाही.','Products':'उत्पादने','Manage products':'उत्पादने व्यवस्थापित करा','Product name':'उत्पादनाचं नाव','Price (optional)':'किंमत (ऐच्छिक)','Product details (optional)':'तपशील (ऐच्छिक)','Save product':'उत्पादन सेव्ह करा','No products yet':'अजून उत्पादने नाहीत','Product saved':'उत्पादन सेव्ह झालं','Product removed':'उत्पादन काढलं','Limit: 50 products':'कमाल 50 उत्पादने','Nearby services':'जवळच्या सेवा','Taluka':'तालुका','Weekly off':'साप्ताहिक सुट्टी','No weekly off':'साप्ताहिक सुट्टी नाही','Opens at':'उघडण्याची वेळ','Closes at':'बंद होण्याची वेळ','WhatsApp number':'WhatsApp नंबर','Business logo':'दुकानाचा लोगो','Get Directions':'मार्ग पाहा','Local offers':'स्थानिक ऑफर्स','Valid till':'मुदत','No active offers':'सध्या ऑफर नाही','Add offer':'ऑफर जोडा','Stop offer':'ऑफर थांबवा','Offer title':'ऑफरचं शीर्षक','Discount (optional)':'सवलत (ऐच्छिक)','Offer details (optional)':'ऑफरचा तपशील (ऐच्छिक)','Valid until':'कधीपर्यंत','Save offer':'ऑफर सेव्ह करा','Offer saved':'ऑफर सेव्ह झाली','Offer stopped':'ऑफर थांबवली','Choose a future date':'भविष्यातील तारीख निवडा','Logo saved. Choose a new one only to replace it.':'लोगो सेव्ह आहे. नवीन फक्त बदलण्यासाठी निवडा.','Business details (only for business ads)':'व्यवसायाची माहिती (फक्त business ads साठी)','Offers stop showing automatically after the valid date.':'मुदत संपल्यावर ऑफर आपोआप दिसणं थांबेल.','Everything You Need, All in One Place.':'सर्व गरजा, एकाच ठिकाणी.','Your city, every need, your trusted digital place.':'तुमच्या शहरातील प्रत्येक गरजेसाठी, तुमचं हक्काचं डिजिटल व्यासपीठ!','Free launch period: no listing limit':'मोफत सुरुवातीच्या काळात listings वर मर्यादा नाही','No enquiries yet':'अजून चौकशी नाही','No favourites yet':'आवडती जागा नाही','Payment history':'पेमेंट इतिहास','Browse without account':'नोंदणीशिवाय पहा','Forgot password?':'पासवर्ड विसरलात?','Search services':'सेवा शोधा','Account':'खाते','My service requests':'माझ्या सेवा विनंत्या','No requests yet':'अजून विनंती नाही','Open':'खुली','Done':'पूर्ण','Budget':'बजेट','Tell us what you need. Our team will look at it and help you find a provider.':'तुमची गरज सांगा. आमची टीम ती पाहून योग्य सेवा पुरवठादार शोधायला मदत करेल.','What service do you need?':'तुम्हाला कोणती सेवा हवी आहे?','Select service':'सेवा निवडा','Describe what you need':'तुम्हाला काय हवे ते लिहा','e.g. Kitchen tap leaking, need plumber this week':'उदा. स्वयंपाकघरातील नळ गळतो, या आठवड्यात प्लंबर हवा','Area (optional)':'परिसर (ऐच्छिक)','Budget (optional)':'बजेट (ऐच्छिक)','Town or village':'गाव किंवा शहर','Send request':'विनंती पाठवा','Select':'निवडा','Enter a valid 10-digit mobile number':'योग्य 10 अंकी मोबाईल नंबर लिहा','Request sent. We will contact you soon.':'विनंती पाठवली. आम्ही लवकरच संपर्क करू.','Request a service':'सेवा विनंती','Other services':'इतर सेवा','Search services, homes, jobs...':'सेवा, घरे, नोकरी शोधा...','Homes and rooms':'घरे आणि खोल्या','No results. Try another word, or post your request.':'काहीही सापडले नाही. दुसरा शब्द वापरा, किंवा तुमची गरज पोस्ट करा.','1 month':'1 महिना','2 months':'2 महिने','AC':'AC','Add a property first':'आधी मालमत्ता जोडा','Back':'मागे','Book on WhatsApp':'WhatsApp वर बुक करा','Book this vehicle':'हे वाहन बुक करा','Booking opens WhatsApp with your request. GharDar does not take payment. Confirm fare and payment with the provider.':'बुकिंगसाठी तुमची विनंती WhatsApp वर उघडेल. घरदार पैसे घेत नाही. भाडे आणि पैसे देण्याची पद्धत सेवा पुरवठादाराशी निश्चित करा.','Buy / Sell':'खरेदी / विक्री','Change':'बदला','Choose a travel date':'प्रवासाची तारीख निवडा','Deal type':'व्यवहाराचा प्रकार','Declaration':'घोषणा','Departure timings':'निघण्याच्या वेळा','Driver':'चालक','Driver included':'चालक समाविष्ट','Enter the price':'किंमत लिहा','For rent':'भाड्याने','From (city)':'कोठून (शहर)','GharDar only lists this provider. The service, payment and any guarantee are between you and the provider.':'घरदार फक्त ही सेवा पुरवठादार यादीत दाखवते. सेवा, पैसे आणि कोणतीही हमी तुमच्या व पुरवठादारामध्ये आहे.','GharDar only lists your details. We do not give government services, ask for OTP or Aadhaar, or guarantee jobs or meals.':'घरदार फक्त तुमची माहिती यादीत दाखवते. आम्ही सरकारी सेवा देत नाही, OTP किंवा आधार मागत नाही, आणि नोकरी किंवा जेवणाची हमी देत नाही.','I confirm the information is true and I am authorised to give this service.':'मी पुष्टी करतो की दिलेली माहिती खरी आहे आणि ही सेवा देण्याचा मला अधिकार आहे.','Included':'समाविष्ट','Name':'नाव','Name (optional)':'नाव (ऐच्छिक)','Next':'पुढे','No':'नाही','No extra details needed for this category. Tap Next.':'या प्रकारासाठी अधिक माहिती लागत नाही. पुढे दाबा.','None':'काहीही नाही','Not included':'समाविष्ट नाही','Not verified yet':'अजून पडताळणी नाही','Other item name':'इतर वस्तूचे नाव','Other services':'इतर सेवा','Passengers':'प्रवासी','Please fill':'कृपया भरा','Price list':'किमतीची यादी','Provider has not shared a WhatsApp number yet':'पुरवठादाराने अजून WhatsApp नंबर दिलेला नाही','Registration or licence number':'नोंदणी किंवा परवाना क्रमांक','Registration or licence number (if any)':'नोंदणी किंवा परवाना क्रमांक (असल्यास)','Rent and PG':'भाडे आणि PG','Residential or commercial?':'निवासी की व्यावसायिक?','Return trip also':'परतीचा प्रवासही','Return trip also available':'परतीचा प्रवासही उपलब्ध','Seats':'आसने','Select property type':'मालमत्तेचा प्रकार निवडा','Service mode':'सेवेची पद्धत','Shop and Business Ads':'दुकान व व्यवसाय जाहिराती','Shops':'दुकाने','Step':'पायरी','Tap to skip':'वगळण्यासाठी दाबा','Tick at least one item and enter its price':'किमान एक वस्तू निवडा आणि तिची किंमत लिहा','Tick the declaration box to continue':'पुढे जाण्यासाठी घोषणेची खूण करा','Tick the items you sell and enter the price for each. You can change the unit.':'तुम्ही विकत असलेल्या वस्तू निवडा आणि प्रत्येकाची किंमत लिहा. एकक बदलता येते.','To (city)':'कुठे (शहर)','Travel and Vehicles':'प्रवास आणि वाहने','Travel date':'प्रवासाची तारीख','Travel details':'प्रवासाचा तपशील','Up to 300 characters':'जास्तीत जास्त 300 अक्षरे','Vehicle model':'वाहनाचे मॉडेल','What are you looking to do?':'तुम्हाला काय करायचे आहे?','What work do you do? Experience, timings, areas you serve.':'तुम्ही कोणते काम करता? अनुभव, वेळा, आणि सेवा देणारे भाग.','Yes':'होय','months':'महिने','years':'वर्षे','Business types':'व्यवसायाचे प्रकार','Shops and services near you':'तुमच्या जवळची दुकाने आणि सेवा','Preferences':'पसंती','Help':'मदत',"Can't find it?":'सेवा सापडत नाही?','Tell us what you need.':'तुम्हाला काय हवे ते सांगा.','See all':'सर्व पहा','Services':'सेवा','By continuing you accept our':'पुढे गेल्यास तुम्ही आमच्या','Terms of Use':'वापराच्या अटी','and':'आणि','Privacy Policy':'गोपनीयता धोरण','Map':'नकाशा','Share':'शेअर करा','Sort by':'क्रम','Newest first':'नवीन आधी','Rent: low to high':'भाडे: कमी ते जास्त','Rent: high to low':'भाडे: जास्त ते कमी','New enquiries':'नवीन चौकशी','View':'पहा','Add your mobile number so owners can call or WhatsApp you.':'Call आणि WhatsApp साठी तुमचा मोबाईल नंबर द्या, म्हणजे मालक तुमच्याशी बोलू शकतील.','Add mobile number':'मोबाईल नंबर जोडा','Add your mobile number first':'आधी तुमचा मोबाईल नंबर द्या','Daily Needs':'दैनंदिन गरजा','Hall and function room':'सभागृह आणि हॉल','Milk delivery':'दूध पुरवठा','Newspaper':'वर्तमानपत्र','Water jar':'पाण्याचा जार','Gas cylinder':'गॅस सिलेंडर','Tiffin and mess':'टिफिन आणि मेस','Laundry and ironing':'धुलाई आणि इस्त्री','City guide':'शहर मार्गदर्शक','Emergency numbers and move-in checklist':'आपत्कालीन नंबर आणि घरात राहायला जाण्याची यादी','PG and hostel':'PG आणि हॉस्टेल','Shops and offices':'दुकान आणि ऑफिस','Emergency numbers':'आपत्कालीन नंबर','Police, fire, ambulance':'पोलीस, अग्निशमन, रुग्णवाहिका','Move-in checklist':'घरात राहायला जाण्याची यादी','Local area details will be added area by area. Emergency numbers are general.':'परिसराची माहिती भागानुसार हळूहळू जोडली जाईल. आपत्कालीन नंबर सर्वसाधारण आहेत.','Fire':'अग्निशमन','Ambulance':'रुग्णवाहिका','Amenities':'सुविधा','Pet friendly':'पाळीव प्राणी चालतात','Power backup':'वीज बॅकअप','Water supply':'पाणी पुरवठा','Balcony':'बाल्कनी','Reviews':'प्रतिक्रिया','No reviews yet':'अजून प्रतिक्रिया नाही','Your rating':'तुमचं रेटिंग','Your review':'तुमची प्रतिक्रिया','Submit review':'प्रतिक्रिया द्या','Review saved':'प्रतिक्रिया जतन झाली','Could not save review. Try again later.':'प्रतिक्रिया जतन झाली नाही, नंतर पुन्हा प्रयत्न करा','Reviews are not available right now':'प्रतिक्रिया सध्या उपलब्ध नाहीत','Rent calculator':'भाडे कॅल्क्युलेटर','How much rent can I afford?':'किती भाडं परवडेल?','Monthly take-home salary':'महिन्याचा हातात येणारा पगार','Existing EMI per month':'महिन्याचा EMI (असल्यास)','Calculate':'हिशोब करा','Suggested maximum rent':'सुचवलेलं कमाल भाडं','About 30% of money left after EMI':'EMI वजा केल्यावर उरलेल्या रकमेच्या सुमारे 30%','Deposit to plan for':'डिपॉझिटसाठी नियोजन','This is only an estimate. Check your own budget before you sign.':'हा फक्त अंदाज आहे. करार करण्यापूर्वी तुमचं बजेट स्वतः तपासा.','Post your ad':'जाहिरात टाका','Verified':'पडताळलेलं','Verification pending':'पडताळणी बाकी','Your ad will show the Verified tag':'तुमच्या जाहिरातीवर Verified चिन्ह दिसेल','Admin will verify you before the ad goes live':'जाहिरात लाइव्ह होण्यापूर्वी Admin तुमची पडताळणी करेल','Enquiries on my listings':'माझ्या जाहिरातींवरील चौकशा','My enquiries':'मी केलेल्या चौकशा','Home or shop ad':'घर किंवा दुकान जाहिरात','Business or shop ad':'दुकान आणि व्यवसाय जाहिरात','Service ad':'सेवा जाहिरात','Your ads and enquiries':'तुमच्या जाहिराती आणि चौकशा','Rent out a home or room':'घर किंवा खोली भाड्याने द्या','Shops, hotels, clinics and offices':'दुकान, हॉटेल, दवाखाना, ऑफिस','Repair, cleaning, shifting, events':'दुरुस्ती, साफसफाई, शिफ्टिंग, इव्हेंट','Sign in to post':'जाहिरात टाकण्यासाठी login करा','Post your business ad':'तुमची व्यवसाय जाहिरात टाका','Post business ad':'व्यवसाय जाहिरात टाका','Free for the first 3 months':'पहिले 3 महिने जाहिरात मोफत आहे','Log in with Owner account to post':'जाहिरात टाकण्यासाठी Owner खात्याने login करा','Find your next home':'तुमचं पुढचं घर इथे शोधा','Namaskar! What do you need?':'नमस्कार! तुम्हाला काय हवं आहे?','Search rental homes':'घर भाड्याने शोधा','Room, flat, PG, hostel, shop, office':'खोली, फ्लॅट, PG, हॉस्टेल, दुकान, ऑफिस','Post or manage listing':'जाहिरात टाका किंवा व्यवस्थापित करा','Owner login: list your home or service':'मालक म्हणून login करून घर किंवा सेवा टाका','Home repair and maintenance':'घर दुरुस्ती आणि देखभाल','Plumber, electrician, painting, carpenter':'प्लंबर, इलेक्ट्रिशियन, रंगकाम, सुतार','Cleaning':'साफसफाई','Home, water tank, kitchen, bathroom':'घर, पाण्याची टाकी, किचन, बाथरूम','Home shifting':'घर शिफ्टिंग','Local and long distance, tempo, labour':'लोकल आणि लांब पल्ला, टेम्पो, मजूर','Event management':'इव्हेंट मॅनेजमेंट','Mandap, lighting, catering, decoration':'मंडप, लाइटिंग, केटरिंग, सजावट','Furniture on rent':'फर्निचर भाड्याने','Bed, sofa, fridge, washing machine':'पलंग, सोफा, फ्रीज, वॉशिंग मशीन','See listings near you':'तुमच्या जवळच्या जाहिराती पहा','Already have an account?':'आधीच खाते आहे?','Free to browse.':'पाहणं मोफत.','Search place, city or area':'गाव, शहर किंवा परिसर शोधा','Delete account':'खाते हटवा','View on map':'नकाशावर पहा','Tap a pin to open the listing':'पिनवर टॅप करून जाहिरात उघडा','No map pin for this listing yet':'या जाहिरातीला नकाशावर पिन नाही','Loading…':'लोड होत आहे…','Show nearby places':'परिसर माहिती पहा','Could not load nearby places. Try again later.':'परिसर माहिती मिळाली नाही. थोड्या वेळाने पुन्हा प्रयत्न करा.','Source: OpenStreetMap contributors. Check distances yourself.':'माहिती स्रोत: OpenStreetMap. अंतर स्वतः तपासा.','Nothing found within 1.5 km on the map':'नकाशावर दीड किमीत काही सापडले नाही','Try again':'पुन्हा प्रयत्न करा','Nearby places':'परिसर','Pin on map':'नकाशावर जागा','optional':'ऐच्छिक','Tap the map where the property is. This pin shows on the map and gives nearby places.':'मालमत्ता आहे तिथे नकाशावर टॅप करा. यामुळे जाहिरात नकाशावर दिसेल आणि परिसर माहिती मिळेल.','Compare':'तुलना','Watch video':'व्हिडिओ पहा','Video link':'व्हिडिओ लिंक (YouTube/Drive)','Add at least 2 to compare':'तुलनेसाठी किमान २ जाहिराती निवडा','You can compare up to 3':'एकावेळी जास्तीत जास्त ३ जाहिराती तुलना करता येतात','Clear':'काढा','Rent receipt':'भाडे पावती','Tenant name':'भाडेकरूचे नाव','Month':'महिना','Amount':'रक्कम','Paid by':'पैसे कसे दिले','Make receipt':'पावती बनवा','Share on WhatsApp':'WhatsApp वर पाठवा','Print or save PDF':'प्रिंट / PDF','Property':'मालमत्ता','Receipt no.':'पावती क्र.','Landlord':'मालक','Tenant':'भाडेकरू','Paid on':'तारीख','Bathroom':'बाथरूम','Place':'ठिकाण','Rent':'भाडे','BHK':'BHK','Welcome':'स्वागत आहे','Total listings':'एकूण जाहिराती','Verification pending':'पडताळणी बाकी','Live':'सुरू','Featured listings':'खास जाहिराती','mo':'महिना','All types':'सर्व प्रकार','Service types':'सेवेचे प्रकार','Choose at least one service type':'किमान एक सेवा प्रकार निवडा','Home Rent':'घर भाड्याने','From':'सुरुवात','Not available':'उपलब्ध नाही','No services found yet':'अजून सेवा नाही','Add Service':'सेवा जाहिरात टाका','Service category':'सेवेचा प्रकार','Price':'किंमत','Per':'एकक','Service name':'सेवेचे नाव','Our services':'आमच्या सेवा','per visit':'प्रति भेट','per day':'प्रति दिवस','per hour':'प्रति तास','per event':'प्रति कार्यक्रम','per shifting':'प्रति शिफ्टिंग','per month':'प्रति महिना','fixed price':'ठरलेली किंमत','Chat':'चॅट','Type a message':'संदेश लिहा','Send':'पाठवा','Request visit':'पाहायला येण्याची विनंती','Visit date':'तारीख','Visit time':'वेळ','Visit request':'पाहण्याची विनंती','Accept':'मान्य','Decline':'नको','Visit accepted':'भेट मान्य','Visit declined':'भेट नाकारली','Girls only':'फक्त मुली','Boys only':'फक्त मुले','Press back again to exit':'बाहेर पडण्यासाठी पुन्हा Back दाबा','GharDar':'घरदार','Kolhapur district':'कोल्हापूर जिल्हा','List your business free':'तुमचा व्यवसाय मोफत नोंदवा','Reach local customers in Kolhapur district':'कोल्हापूर जिल्ह्यातील ग्राहकांपर्यंत पोहोचा','Start now':'सुरू करा','Featured listing':'प्रमुख जाहिरात','Home Repair':'घर दुरुस्ती','Home Shifting':'घर शिफ्टिंग','Events':'इव्हेंट्स','Jobs':'नोकरी','Travel':'प्रवास','Beauty':'ब्युटी','All services':'सर्व सेवा','Home services':'घर सेवा','Property for Sale':'मालमत्ता विक्री','Monsoon: leaks, waterproofing and repairs':'पावसाळा: गळती, वॉटरप्रूफिंग आणि घर दुरुस्ती','Diwali: home cleaning and painting':'दिवाळी: घर साफसफाई आणि रंगकाम','Wedding season: mandap, catering and photography':'लग्नसराई: मंडप, कॅटरिंग आणि फोटोग्राफी','Summer: AC and fridge service':'उन्हाळा: AC आणि फ्रीज सर्व्हिस','Latest listings':'ताज्या जाहिराती','Local Business':'स्थानिक व्यवसाय','View All':'सर्व पहा','Explore Categories':'प्रकार निवडा','Explore Now':'शोधायला सुरुवात करा','Sent for review':'तपासणीसाठी पाठवले','Our team will check your listing. It will be visible to everyone after approval.':'आमची टीम तुमची जाहिरात तपासेल. मंजुरीनंतर ती सर्वांना दिसेल.','View my listings':'माझ्या जाहिराती पाहा','Go to Home':'मुख्य पानावर जा','Neighbourhood':'आजूबाजूचा परिसर','Morning':'सकाळी','Afternoon':'दुपारी','Evening':'संध्याकाळी','Time':'वेळ','Verified provider':'सत्यापित पुरवठादार','reviews':'प्रतिक्रिया','Mark rented':'भाड्याने दिले म्हणून चिन्हांकित करा','Mark available':'पुन्हा उपलब्ध करा','Helpful numbers':'उपयुक्त नंबर','sq ft':'चौ. फूट','Find a place to call home':'घर शोधा, इथेच तुमचे घर','Plumber, painting, pest control':'प्लंबर, रंगकाम, कीड नियंत्रण','Type':'प्रकार','What needs fixing?':'काय दुरुस्त करायचे आहे?','Verified providers in this category will get your request as an alert.':'या प्रकारातील सत्यापित पुरवठादारांना तुमची विनंती सूचना म्हणून मिळेल.','Specialties':'विशेषता','Service area':'सेवा क्षेत्र','Working hours':'कामाचे वेळ','Not added yet':'अजून जोडले नाही','Directions':'दिशा','Signed in':'लॉगिन आहे','Expires in':'संपेल','days':'दिवसांत','Price on request':'किंमत विचारा','Featured homes':'निवडक घरे','/ month':'/ महिना','Saved & Activity':'जतन आणि हालचाल','Requests':'विनंत्या','My listings':'माझ्या जाहिराती','Listings and services':'जाहिराती आणि सेवा','Mark rented or sold':'भाड्याने किंवा विकले म्हणून चिन्हांकित करा','Saved searches':'जतन केलेले शोध','Help and legal':'मदत आणि कायदेशीर','Share the app':'ॲप शेअर करा','Terms and privacy':'अटी आणि गोपनीयता','Category':'प्रकार','Medical':'वैद्यकीय','Other':'इतर','Furnishing & pricing':'सुविधा आणि किंमत','Browse services':'सेवा पाहा','Support':'सहाय्य','No providers saved yet. Save a plumber or painter you like and they will appear here.':'अजून कोणतेही पुरवठादार जतन केलेले नाहीत. आवडणारा प्लंबर किंवा रंगारी जतन करा, तो इथे दिसेल.','Pending review':'तपासणी सुरू','Rented or sold':'भाड्याने किंवा विकले','Add a new listing':'नवी जाहिरात जोडा','Saved homes':'जतन केलेली घरे','Saved providers':'जतन केलेले पुरवठादार','No saved homes yet':'अजून कोणतीही घरे जतन केलेली नाहीत','No saved providers yet':'अजून कोणतेही पुरवठादार जतन केलेले नाहीत','of':'पैकी','What do you need?':'तुम्हाला काय हवे?','Where and when':'कुठे आणि कधी','Your contact':'तुमचा संपर्क','Recommended':'शिफारस','Years':'वर्षे','Status':'स्थिती','Provider':'पुरवठादार','Request a quote':'दरपत्रक मागवा','Cleaning and maintenance':'साफसफाई आणि देखभाल','Moving and storage':'शिफ्टिंग आणि साठवण','Events and lifestyle':'इव्हेंट आणि जीवनशैली','Learning and jobs':'शिक्षण आणि नोकरी','Shops and trade':'दुकाने आणि व्यापार','Filters':'फिल्टर','Schedule a viewing':'पाहणीची वेळ ठरवा','Contact agent':'मालकाशी बोला','List a property':'मालमत्ता जाहिरात करा','Google login is not allowed on this website yet. Use email login.':'या वेबसाइटवर Google login अजून सुरू नाही. Email login वापरा.','Popup was blocked. Allow popups and try again.':'Popup बंद आहे. Popup ला परवानगी द्या आणि पुन्हा प्रयत्न करा.','Email or Google login is not enabled yet.':'Email किंवा Google login अजून सुरू नाही.','Too many tries. Wait a few minutes.':'खूप प्रयत्न झाले. काही मिनिटे थांबा.','Enter email':'ईमेल लिहा','Enter password':'पासवर्ड लिहा','Login failed. Try again.':'Login अयशस्वी. पुन्हा प्रयत्न करा.','This account is blocked. Contact support.':'हे खाते बंद आहे. मदतीसाठी संपर्क करा.','Sign-in cancelled':'साइन-इन रद्द केले','Something went wrong':'काहीतरी चुकले','Ref':'संदर्भ','Wrong email or password':'ईमेल किंवा पासवर्ड चुकीचा','Account already exists':'हे खाते आधीच आहे','Password must be 8+ characters':'पासवर्ड किमान 8 अक्षरांचा हवा','Invalid email':'ईमेल चुकीचा आहे','No internet':'इंटरनेट नाही','Rent, buy or hire local services':'भाड्याने, खरेदी किंवा स्थानिक सेवा मिळवा','Education':'शिक्षण','Lost and found':'हरवले / सापडले','Post lost or found item':'हरवले किंवा सापडलेली वस्तू टाका','Lost':'हरवले','Found':'सापडले','Lost or found':'हरवले की सापडले','No items posted yet':'अजून कोणी पोस्ट केले नाही','Could not load. Try again.':'लोड झाले नाही. पुन्हा प्रयत्न करा','Remove':'काढा','Describe the item':'वस्तूचे वर्णन','Title':'शीर्षक','Photo (optional)':'फोटो (ऐच्छिक)','Latest notices':'ताज्या सूचना','Notices':'सूचना','Send notice':'सूचना पाठवा','Notice sent':'सूचना पाठवली','Write the notice (max 280 characters)':'सूचना लिहा (जास्तीत जास्त 280 अक्षरे)','Posted':'पोस्ट झाले','Loading…':'लोड होत आहे…','e.g. Black wallet near Shivaji chowk':'उदा. शिवाजी चौकाजवळ काळे पाकीट','Write the notice':'सूचना लिहा','Free today':'आज मोकळा आहे','Open 24 hours':'२४ तास उघडे','When needed':'कधी हवे','Today':'आज','Tomorrow':'उद्या','This week':'या आठवड्यात','As soon as possible':'लवकरात लवकर','Address (optional)':'पत्ता (ऐच्छिक)','Available today':'आज उपलब्ध','Make available today':'आज उपलब्ध करा','Providers in demand':'जास्त पुरवठादार असलेल्या सेवा','How it works':'कसे वापरायचे','Choose a provider':'पुरवठादार निवडा','Work gets done':'काम पूर्ण','Describe the work and we will help':'काम सांगा, आम्ही मदत करू','Tambakhu Bazar, chessboard-style road layout and Siddheshwar temple':'तंबाखू बाजार, बुद्धिबळाच्या पटासारखी रस्त्यांची रचना आणि सिद्धेश्वर मंदिर','Siddheshwar Temple':'सिद्धेश्वर मंदिर','Temple':'मंदिर','In Jaysingpur city':'जयसिंगपूर शहरात','City\'s village deity. Check timings before you visit.':'शहराचे ग्रामदैवत. भेटीपूर्वी वेळा तपासा.','Tambakhu Bazar':'तंबाखू बाजार','Market':'बाजार','Jaysingpur city':'जयसिंगपूर शहर','One of India\'s large tobacco markets. Big trade in tobacco, rice, maize and grains.':'देशातील मोठ्या तंबाखू बाजारांपैकी एक. तंबाखू, तांदूळ, मका आणि धान्याचा मोठा व्यापार.','Chessboard-style road layout':'बुद्धिबळाच्या पटासारखी रचना','Feature':'वैशिष्ट्य','Whole city':'संपूर्ण शहर','The city is laid out with roads at right angles. Few towns in Maharashtra have this layout.':'शहराची आखणी काटकोनात रस्त्यांनी केलेली आहे. महाराष्ट्रातील थोड्या शहरांमध्ये अशी रचना आहे.','Jaysingpur railway station (JSP)':'जयसिंगपूर रेल्वे स्टेशन (JSP)','Transport':'वाहतूक','On Kolhapur–Miraj route':'कोल्हापूर–मिरज मार्गावर','Nearest station for those coming by train.':'रेल्वेने येणाऱ्यांसाठी जवळचं स्टेशन.','Ambabai temple, Kolhapuri chappal, jaggery, misal and wrestling':'अंबाबाई मंदिर, कोल्हापुरी चप्पल, गूळ, मिसळ आणि कुस्ती','Mahalakshmi (Ambabai) Temple':'महालक्ष्मी (अंबाबाई) मंदिर','Kolhapur city':'कोल्हापूर शहर','The city is called "Dakshin Kashi". The temple\'s antiquity is considered important.':'शहराला "दक्षिण काशी" म्हटलं जातं. मंदिराची प्राचीनता यासाठी महत्त्वाची मानली जाते.','Rankala Lake':'रंकाळा तलाव','It was once a stone quarry. Now one of the city\'s two drinking water lakes.':'पूर्वी दगडाची खाण होती. आता शहराच्या पिण्याच्या पाण्याच्या दोन तलावांपैकी एक.','New Palace (Navin Rajwada)':'न्यू पॅलेस (नवीन राजवाडा)','Major tourist place in the city.':'शहरातील प्रमुख पर्यटनस्थळ.','Panhala Fort':'पन्हाळा किल्ला','Fort':'किल्ला','About 21 km from Kolhapur':'कोल्हापूरपासून सुमारे 21 किमी','Historic hill fort.':'डोंगरावरचा ऐतिहासिक किल्ला.','Jyotiba Temple':'ज्योतिबा मंदिर','About 19 km from Kolhapur':'कोल्हापूरपासून सुमारे 19 किमी','Famous shrine.':'प्रसिद्ध देवस्थान.','Kolhapuri chappal':'कोल्हापुरी चप्पल','Shopping':'खरेदी','City markets':'शहरातील बाजारपेठ','Handmade leather chappal. Got Geographical Indication (GI) tag in 2019.':'हाताने बनवलेली चामड्याची चप्पल. 2019 मध्ये भौगोलिक मानांकन (GI) मिळालं.','Kolhapuri misal, mutton and jaggery':'कोल्हापुरी मिसळ, मटण आणि गूळ','Food':'खाद्य','Across the city':'शहरभर','Kolhapuri misal and mutton are famous. Kolhapuri jaggery also has a GI tag.':'कोल्हापुरी मिसळ आणि मटण प्रसिद्ध आहेत. कोल्हापुरी गुळालाही GI मानांकन आहे.','Khasbag wrestling ground':'खासबाग कुस्ती मैदान','Sports':'क्रीडा','Known as the largest wrestling ground in India.':'भारतातील सर्वात मोठं कुस्ती मैदान म्हणून ओळखलं जातं.','Powerloom and textile industry, "Manchester of Maharashtra"':'यंत्रमाग आणि कापड उद्योग, "महाराष्ट्राचे मँचेस्टर"','Powerloom textile industry':'कापड उद्योग (यंत्रमाग)','Industry':'उद्योग','Across Ichalkaranji city':'इचलकरंजी शहरभर','Denim, canvas and chiffon are woven. Sold across India and exported.':'डेनिम, कॅनव्हास, शिफॉन असे कापड बनते. देशभर विकलं जातं आणि निर्यातही होतं.','Deccan Co-operative Spinning Mill (1962)':'डेक्कन को-ऑपरेटिव्ह स्पिनिंग मिल (1962)','Known as the first co-operative yarn mill in Asia.':'आशियातील पहिली सहकारी सूत गिरणी म्हणून ओळखली जाते.','Ichalkaranji Rajwada':'इचलकरंजी राजवाडा','Ichalkaranji city':'इचलकरंजी शहर','City palace. Check timings and information before you visit.':'शहरातील राजवाडा. भेटीपूर्वी वेळा आणि माहिती तपासा.','Shirol industrial area':'शिरोळ औद्योगिक परिसर','Shirol town':'शिरोळ शहर','Sugar factories, auto industry and nearby Nrusinhwadi Datta temple':'साखर कारखाने, ऑटो उद्योग आणि जवळचं नृसिंहवाडी दत्त मंदिर','Sugar factories and auto spare parts industries are growing fast. About 7 km from Jaysingpur.':'साखर कारखाने आणि ऑटो सुट्या भागांचे उद्योग वेगाने वाढत आहेत. जयसिंगपूरपासून सुमारे 7 किमी.','Shri Nrusinha Saraswati Datta Temple (Nrusinhwadi)':'श्री नृसिंह सरस्वती दत्त मंदिर (नृसिंहवाडी)','Shirol taluka, on the bank of Krishna river':'शिरोळ तालुका, कृष्णा नदीच्या काठावर','Nrusinhwadi food':'नृसिंहवाडीचे खाद्यपदार्थ','Near the temple':'मंदिराजवळ','Basundi, Kandi peda and Kavath barfi are famous. Stay can be found in local homes.':'बासुंदी, कंदी पेढे आणि कवठाची बर्फी प्रसिद्ध आहेत. राहण्याची सोय स्थानिक घरांमध्ये मिळू शकते.','Kurundwad ghat, Santaji Ghorpade samadhi and Vishnupant Chhatre, father of circus':'कुरुंदवाड घाट, संताजी घोरपडे समाधी आणि सर्कसचे जनक विष्णुपंत छत्रे','Kurundwad ghat':'कुरुंदवाड घाट','Near Krishna river':'कृष्णा नदीजवळ','Built by the Patwardhan kings around 1795.':'सुमारे 1795 मध्ये पटवर्धन राजांनी बांधलेला घाट.','Santaji Ghorpade samadhi':'संताजी घोरपडे यांची समाधी','Historic':'ऐतिहासिक','Maratha commander-in-chief of the time of Aurangzeb. Check the exact samadhi location before you visit.':'औरंगजेबाच्या काळातील मराठा सरसेनापती. समाधीची नेमकी जागा भेटीपूर्वी तपासा.','Vishnupant Chhatre':'विष्णुपंत छत्रे','Person':'व्यक्ती','Linked with Kurundwad':'कुरुंदवाडशी संबंधित','Ringmaster considered the inventor of the circus in India.':'भारतात सर्कसचे शोधक मानले जाणारे रिंगमास्टर.','Vishnu Digambar Paluskar':'विष्णू दिगंबर पलुस्कर','Famous Hindustani classical singer. Name is in the list of famous people of Kurundwad.':'प्रसिद्ध हिंदुस्थानी शास्त्रीय गायक. कुरुंदवाडच्या प्रसिद्ध व्यक्तींच्या यादीत नाव आहे.','Nrusinhwadi (Datta temple)':'नृसिंहवाडी (दत्त मंदिर)','About 2 km from Kurundwad':'कुरुंदवाडपासून सुमारे 2 किमी','Nearby famous Datta shrine. Details are in the Shirol section.':'जवळचं प्रसिद्ध दत्त क्षेत्र. तपशील शिरोळ विभागात आहे.','Save this search':'हा शोध सेव्ह करा','New':'नवीन','Open now':'आत्ता उघडे','Closed now':'आत्ता बंद','Share GharDar with a friend':'मित्राला GharDar सांगा','See all listings by this provider':'या पुरवठादाराच्या सर्व जाहिराती','Voice search':'आवाजाने शोधा','Provider':'पुरवठादार','Listings':'जाहिराती','No listings yet':'अजून जाहिराती नाहीत','Search saved':'शोध सेव्ह झाला','Voice not supported on this phone':'या फोनवर आवाज शोध चालत नाही','Nearest first':'सर्वात जवळचे आधी','Location not allowed. Nearest sort is not available.':'स्थान परवानगी नाही. सर्वात जवळचे सर्च उपलब्ध नाही.','Install GharDar on this phone':'हे अ‍ॅप फोनवर install करा',};
let LANG='en';try{LANG=localStorage.getItem('rm_lang')||'en'}catch(e){}
export const t=k=>(LANG==='mr'&&MR[k])||k;
export const isMr=()=>LANG==='mr';
export function toggleLang(){LANG=LANG==='en'?'mr':'en';try{localStorage.setItem('rm_lang',LANG)}catch(e){}render()}
// Theme: 'system' follows the phone; 'light' or 'dark' is the person's own choice.
let THEME='system';try{THEME=localStorage.getItem('rm_theme')||'system'}catch(e){}
export const getTheme=()=>THEME;
export function applyTheme(){const r=document.documentElement;if(THEME==='system')r.removeAttribute('data-theme');else r.setAttribute('data-theme',THEME)}
export function setTheme(v){THEME=v;try{localStorage.setItem('rm_theme',v)}catch(e){}applyTheme()}
applyTheme();
export const getLang=()=>LANG;

export const CATS=[['room','Single Room','एक खोली'],['1bhk','1 BHK Flat','1 BHK फ्लॅट'],['2bhk','2 BHK Flat','2 BHK फ्लॅट'],['3bhk','3 BHK Flat','3 BHK फ्लॅट'],['house','Independent House','स्वतंत्र घर'],['pg','Paying Guest (PG)','पेइंग गेस्ट (PG)'],['hostel','Hostel','हॉस्टेल'],['shop','Shop for Rent','दुकान भाड्याने'],['office','Office for Rent','ऑफिस भाड्याने'],['comm','Commercial Property','व्यावसायिक जागा'],['godown','Warehouse / Godown','गोदाम']];
/* Line icons, same style as the home page */
const LICONS={photo:'<path d="M3 5h18v14H3zM3 16l5-5 4 4 3-3 6 6"/><circle cx="16" cy="9" r="1.5"/>',star:'<path d="M12 3l2.7 5.8 6.3.7-4.7 4.3 1.3 6.2-5.6-3.2L6.400 20l1.300-6.2L3 9.500l6.300-.7z"/>',phone:'<path d="M5 3h4l2 5-3 2a12 12 0 0 0 6 6l2-3 5 2v4c0 1-1 2-2 2C10 21 3 14 3 5c0-1 1-2 2-2z"/>',clinic:'<path d="M4 21V6h16v15M2 21h20M12 8v6M9 11h6M10 21v-4h4v4"/>',home:'<path d="M3 11l9-7 9 7M5 10v10h14V10M10 20v-5h4v5"/>',post:'<path d="M4 20h4L19 9l-4-4L4 16zM13 7l4 4"/>',guide:'<path d="M3 6l6-2 6 2 6-2v14l-6 2-6-2-6 2zM9 4v14M15 6v14"/>',pin:'<path d="M12 21s7-6 7-11a7 7 0 0 0-14 0c0 5 7 11 7 11z"/><circle cx="12" cy="10" r="2.5"/>',help:'<path d="M4 5h16v11H9l-5 4z"/>',list:'<path d="M6 4h12v17H6zM9 9h6M9 13h6M9 17h4"/>',svc_repair:'<path d="M14 6a4 4 0 0 0 5 5l-9 9a2.8 2.8 0 0 1-4-4l9-9"/>',svc_clean:'<path d="M14 3l-4 9M6 12h9l2 9H4zM9 21v-4M13 21v-4"/>',svc_event:'<path d="M4 20l5-13 8 8zM14 4v2M19 9h2M17 6l2-2"/>',svc_shift:'<path d="M2 6h12v10H2zM14 10h4l3 3v3h-7"/><circle cx="6" cy="18" r="2"/><circle cx="17" cy="18" r="2"/>',svc_furn:'<path d="M5 11V7h14v4M3 11h4v3h10v-3h4v7H3zM6 18v2M18 18v2"/>',svc_beauty:'<circle cx="6" cy="7" r="3"/><circle cx="6" cy="17" r="3"/><path d="M8.5 9l11.5 9M8.5 15L20 6"/>',svc_edu:'<path d="M2 9l10-5 10 5-10 5zM6 11v5c3 3 9 3 12 0v-5M22 9v6"/>',svc_used:'<path d="M20 11a8 8 0 0 0-14-5L4 8M4 3v5h5M4 13a8 8 0 0 0 14 5l2-2M20 21v-5h-5"/>',svc_travel:'<path d="M5 17H3v-5l2-6h14l2 6v5h-2M3 12h18"/><circle cx="7" cy="17" r="2"/><circle cx="17" cy="17" r="2"/>',svc_biz:'<path d="M4 4h16l1 5H3zM5 9v11h14V9M10 20v-6h4v6"/>',svc_daily:'<path d="M4 9h16l-2 11H6zM8 9l4-6 4 6"/>',svc_eseva:'<path d="M3 9l9-5 9 5zM5 10v8M10 10v8M14 10v8M19 10v8M3 21h18"/>',svc_jobs:'<path d="M3 8h18v12H3zM8 8V4h8v4M3 13h18"/>',svc_tiffin:'<path d="M6 8h12v12H6zM6 12h12M6 16h12M9 8V4h6v4"/>',svc_sell:'<path d="M3 3h8l10 10-8 8L3 11z"/><circle cx="8" cy="8" r="1.5"/>'};
export const lic=(k,s=26)=>`<svg viewBox="0 0 24 24" width="${s}" height="${s}" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${LICONS[k]||LICONS.list}</svg>`;
export const SVC=[['svc_repair','Home Repair and Maintenance','घर दुरुस्ती आणि देखभाल','🔧'],['svc_clean','Cleaning','साफसफाई','🧹'],['svc_event','Event Management','इव्हेंट मॅनेजमेंट','🎉'],['svc_shift','Home Shifting','घर शिफ्टिंग','🚚'],['svc_furn','Furniture on Rent','फर्निचर भाड्याने','🛋️'],['svc_beauty','Beauty and Salon at Home','ब्युटी आणि घरी सलून','💄'],['svc_edu','Education and Coaching','शिक्षण आणि कोचिंग','🎓'],['svc_used','Used Goods','जुन्या वस्तू','♻️'],['svc_travel','Travel and Vehicles','प्रवास आणि गाड्या','🚐'],['svc_biz','Shop and Business Ads','दुकान आणि व्यवसाय जाहिरात','🏪'],['svc_daily','Daily Needs','दैनंदिन गरजा','🥛'],['svc_eseva','Digital E-Seva Kendra','डिजिटल ई-सेवा केंद्र','🏛️'],['svc_jobs','Local Jobs and Workers','स्थानिक कामे आणि कामगार','👷'],['svc_tiffin','Homemade Food and Tiffin','घरगुती जेवण आणि टिफिन','🍱'],['svc_sell','Sell Property','मालमत्ता विक्री','🏡']];
export const SUBS={
svc_repair:[['plumbing','Plumbing','प्लंबिंग'],['electrician','Electrician','इलेक्ट्रिशियन'],['painting','Colour and Painting','रंगकाम'],['carpenter','Carpenter','सुतारकाम'],['appliance','AC and Appliance Repair','AC आणि उपकरण दुरुस्ती'],['washing','Washing Machine Repair','वॉशिंग मशीन दुरुस्ती'],['fridge','Refrigerator Repair','फ्रीज दुरुस्ती'],['ro','RO / Water Purifier Repair','RO / वॉटर प्युरिफायर दुरुस्ती'],['geyser','Geyser Repair','गिझर दुरुस्ती'],['chimney','Chimney Repair','चिमणी दुरुस्ती'],['microwave','Microwave Repair','मायक्रोवेव्ह दुरुस्ती'],['tv','TV Repair','टीव्ही दुरुस्ती'],['leakage','Waterproofing and Leakage','वॉटरप्रूफिंग आणि गळती'],['tiles','Tiles and Flooring','फरशी आणि टाइल्स'],['pest','Pest Control','कीड नियंत्रण'],['other','Other','इतर']],
svc_clean:[['home','Home Cleaning','घर साफसफाई'],['tank','Water Tank Cleaning','पाण्याची टाकी साफसफाई'],['kitchen','Kitchen Cleaning','किचन साफसफाई'],['bathroom','Bathroom Cleaning','बाथरूम साफसफाई'],['sofa','Sofa and Carpet Cleaning','सोफा आणि कार्पेट'],['office','Office and Shop Cleaning','ऑफिस आणि दुकान'],['deep','Deep Cleaning (before moving in)','सखोल साफसफाई'],['other','Other','इतर']],
svc_daily:[['veg','Vegetables and Fruits','भाजीपाला आणि फळे'],['medical','Medical Store','मेडिकल स्टोअर'],['stationery','Stationery','स्टेशनरी'],['grocery','Grocery Store','किराणा दुकान'],['bakery','Bakery','बेकरी'],['dairy','Dairy Products','दुग्धजन्य पदार्थ'],['household','Daily Household Products','दैनंदिन घरगुती वस्तू'],['milk','Milk delivery','दूध'],['newspaper','Newspaper','वर्तमानपत्र'],['water','Water jar','पाण्याचा जार'],['gas','Gas cylinder','गॅस सिलेंडर'],['laundry','Laundry and ironing','धुलाई आणि इस्त्री'],['other','Other','इतर']],
svc_event:[['wedding','Wedding','लग्न'],['birthday','Birthday Party','वाढदिवस'],['engagement','Engagement Ceremony','साखरपुडा'],['videography','Videography','व्हिडिओग्राफी'],['hall','Hall and function room','सभागृह आणि हॉल'],['mandap','Mandap and Shamiana','मंडप'],['lighting','Lighting','लाइटिंग'],['catering','Catering','केटरिंग'],['decoration','Decoration','सजावट'],['sound','Sound and DJ','साउंड आणि DJ'],['photo','Photography and Video','फोटो आणि व्हिडिओ'],['flowers','Flowers','फुले'],['chairs','Chairs and Utensils','खुर्च्या आणि भांडी'],['planner','Full Event Planner','पूर्ण इव्हेंट प्लॅनर'],['other','Other','इतर']],
svc_shift:[['local','Local Shifting','लोकल शिफ्टिंग'],['long','Long Distance Shifting','लांब पल्ल्याचे शिफ्टिंग'],['tempo','Tempo and Mini Truck','टेम्पो आणि मिनी ट्रक'],['goods','Household Goods Transport','घरगुती सामान वाहतूक'],['pickup','Pickup Vehicle','पिकअप गाडी'],['construction','Construction Material Transport','बांधकाम साहित्य वाहतूक'],['labour','Labour for Loading','मजूर'],['packing','Packing Material','पॅकिंग साहित्य'],['other','Other','इतर']],
svc_biz:[['shop','Shop','दुकान'],['showroom','Showroom','शोरूम'],['restaurant','Restaurant and Hotel','हॉटेल आणि रेस्टॉरंट'],['salon','Salon and Parlour','सलून आणि पार्लर'],['office','Office Service','ऑफिस सेवा'],['clinic','Clinic and Hospital','दवाखाना आणि हॉस्पिटल'],['gym','Gym and Fitness','जिम'],['bakery','Bakery Products','बेकरी'],['cake','Cake Shop','केक शॉप'],['dairy','Dairy Products','डेअरी'],['bazar','General Store (Bazar)','किराणा आणि बाजार'],['clothing','Clothing Store','कपड्यांचे दुकान'],['fashion','Fashion Accessories','फॅशन अॅक्सेसरीज'],['bag','Bags','बॅग'],['footwear','Footwear','चप्पल आणि बूट'],['electronics','Electronics and Appliances','इलेक्ट्रॉनिक्स आणि उपकरणे'],['electrical','Electrical Shop','इलेक्ट्रिकल दुकान'],['furniture','Furniture','फर्निचर'],['homedecor','Home Décor','गृहसजावट'],['gift','Gift Shop','गिफ्ट शॉप'],['books','Book Store','पुस्तक दुकान'],['other','Other Business','इतर व्यवसाय']],
svc_beauty:[['salon_home','Salon at Home','घरी सलून'],['makeup','Makeup and Hair Styling','मेकअप आणि हेअर स्टाइल'],['mehndi','Mehndi','मेहंदी'],['bridal','Bridal Makeup','नवरी मेकअप']],
svc_edu:[['school','School','शाळा'],['college','College and Junior College','कॉलेज आणि ज्युनियर कॉलेज'],['coaching','Coaching Classes (MPSC, UPSC, Banking, NEET)','कोचिंग क्लासेस (MPSC, UPSC, बँकिंग, NEET)'],['tuition','Home Tutor and Tuition','घरगुती शिकवणी'],['preschool','Play School and Nursery','प्ले स्कूल आणि नर्सरी'],['computer','Computer Training','संगणक प्रशिक्षण'],['english','English Speaking Class','इंग्रजी स्पीकिंग क्लास'],['music','Music, Dance and Art','संगीत, नृत्य आणि कला'],['driving','Driving School','ड्रायव्हिंग स्कूल'],['sports','Sports Coaching','क्रीडा प्रशिक्षण'],['other','Other','इतर']],
svc_used:[['furniture','Used Furniture','जुने फर्निचर'],['electronics','Mobile, Laptop and Electronics','मोबाईल, लॅपटॉप आणि इलेक्ट्रॉनिक्स'],['bike','Two-wheeler','दुचाकी'],['appliance','Used Appliances','जुनी उपकरणे'],['clothes','Clothes and Shoes','कपडे आणि चप्पल'],['books','Books and School Items','पुस्तके आणि शालेय साहित्य'],['other','Other','इतर']],
svc_furn:[['bed','Bed and Mattress','पलंग आणि गादी'],['sofa','Sofa','सोफा'],['wardrobe','Wardrobe','कपाट'],['table','Table and Chairs','टेबल आणि खुर्ची'],['dining','Dining Table','डायनिंग टेबल'],['fridge','Fridge','फ्रीज'],['washing','Washing Machine','वॉशिंग मशीन'],['cooler','Cooler and Fan','कूलर आणि पंखा'],['ac','Air Conditioner','AC'],['tv','TV','टीव्ही'],['package','Full Home Package','पूर्ण घर पॅकेज'],['other','Other','इतर']],
svc_travel:[['car','Car (4 seater)','कार (४ सीट)'],['suv','SUV (6-7 seater)','SUV (६-७ सीट)'],['tempo','Tempo Traveller (12-17 seater)','टेम्पो ट्रॅव्हलर (१२-१७ सीट)'],['bus','Bus (30+ seater)','बस (३०+ सीट)'],['other','Other','इतर']],
svc_eseva:[['pan','PAN Card Assistance','PAN कार्ड मदत'],['ration','Ration Card Assistance','रेशन कार्ड मदत'],['income','Income Certificate','उत्पन्न दाखला'],['caste','Caste Certificate','जात दाखला'],['residence','Residence Certificate','रहिवासी दाखला'],['aadhaar','Aadhaar related (authorised centre only)','आधार संबंधित (अधिकृत केंद्र)'],['scheme','Government Scheme Information','सरकारी योजना माहिती'],['online','Online Application Help','ऑनलाइन अर्ज मदत'],['status','Application Status Help','अर्ज स्थिती मदत'],['other','Other','इतर']],
svc_jobs:[['daily','Daily Wage Workers','रोजंदारी कामगार'],['driver','Drivers','ड्रायव्हर'],['domestic','Domestic Workers','घरकाम कामगार'],['welder','Welders','वेल्डर'],['construction','Construction Workers','बांधकाम कामगार'],['helper','Helpers','मदतनीस'],['painter','Painters','रंगारी'],['electrician','Electricians','इलेक्ट्रिशियन'],['plumber','Plumbers','प्लंबर'],['agri','Agricultural Labourers','शेतमजूर'],['other','Other','इतर']],
svc_tiffin:[['meals','Homemade Meals','घरगुती जेवण'],['tiffin','Daily Tiffin','दैनिक टिफिन'],['breakfast','Breakfast','नाश्ता'],['office','Office Tiffin','ऑफिस टिफिन'],['mess','Student Mess','विद्यार्थी मेस'],['monthly','Monthly Meal Plans','मासिक जेवण योजना']],
svc_sell:[['plot','Plot and Land','प्लॉट आणि जमीन'],['flat','Flat','फ्लॅट'],['house','House and Bungalow','घर आणि बंगला'],['shop','Shop','दुकान'],['farm','Farm Land','शेत जमीन'],['other','Other','इतर']]};
export const subName=(cat,id)=>{const x=(SUBS[cat]||[]).find(a=>a[0]===id);return x?(LANG==='mr'?x[2]:x[1]):id};
export const DEFAULT_EPAPERS=[{name:'लोकमत',url:'https://epaper.lokmat.com'},{name:'पुढारी',url:'https://pudhari.news'}];
export const epapers=()=>(DB.mem.settings.epapers&&DB.mem.settings.epapers.length)?DB.mem.settings.epapers:DEFAULT_EPAPERS;
export const visCats=()=>CATS.filter(c=>!(DB.mem.settings.hiddenCats||[]).includes(c[0]));
export const catName=id=>{const c=CATS.find(c=>c[0]===id)||SVC.find(c=>c[0]===id);return c?(LANG==='mr'?c[2]:c[1]):id};

/* ===== State and navigation ===== */
const freshF=()=>({deal:'',district:'',city:'',area:'',cat:'',min:'',max:'',dmax:'',bhk:'',furn:'',pref:'',park:'',avail:'1',q:'',amen:[]});
export const S={user:null,route:'splash',p:{},f:freshF(),tab:'',hist:[],portal:'customer',registering:false,expect:null,site:{}};
export const resetF=()=>{S.f=freshF()};
export const home=()=>!S.user?'welcome':(S.user.role==='admin'||S.user.role==='founder')?'admin':'home';
/* Back returns to the exact screen, tab and scroll position the person came from. */
const snap=()=>({route:S.route,p:{...S.p},f:{...S.f},tab:S.tab,ltab:S.ltab,utab:S.utab,ptab:S.ptab,site:{...S.site},y:window.scrollY});
const viewKey=v=>JSON.stringify([v.route,v.p,v.tab,v.ltab,v.utab,v.ptab,v.site[v.p.id],v.route==='search'?v.f.deal:'']);
const remember=v=>{if(v.route==='splash')return;S.hist.push(v);if(S.hist.length>40)S.hist.shift()};
export function go(r,p={},push=true){if(push)remember(snap());S.route=r;S.p=p;render();scrollTo(0,0)}
export function back(){const h=S.hist.pop();if(!h){go(home(),{},false);return}const{y,...v}=h;Object.assign(S,v);render();scrollTo(0,y)}
/* Runs one tap and records the screen as it was before the tap, if the tap changed what is shown. */
function tap(name,fn){if(name==='back'){fn();return}const before=snap(),n=S.hist.length;fn();
 if(name==='nav'&&S.route===home()){S.hist=[];return}
 if(viewKey(before)===viewKey(snap())){if(S.hist.length>n)S.hist.pop();return}
 if(S.hist.length>n)S.hist[S.hist.length-1]=before;else remember(before)}
let _lp={lang:null,map:null,re:null};
function locPrep(){if(_lp.lang===LANG)return _lp;const pr=Object.entries(MR).filter(([k,v])=>v&&v!==k).map(([k,v])=>LANG==='en'?[v,k]:[k,v]).sort((a,b)=>b[0].length-a[0].length);const esc=x=>x.replace(/[.*+?^${}()|[\]\\]/g,'\\$&');const DV='\\u0900-\\u097F';
 const re=pr.length?new RegExp('(?<![A-Za-z'+DV+'])('+pr.map(p=>esc(p[0])).join('|')+')(?!['+DV+'A-Za-z])','g'):null;_lp={lang:LANG,map:new Map(pr),re};return _lp}
/* Makes one language per screen: text and placeholders are swapped to the chosen language using the MR dictionary. */
export function localize(html){const p=locPrep();if(!p.re)return html;const sw=x=>x.replace(p.re,a=>p.map.get(a)||a);
 return html.replace(/>([^<]+)</g,(m,x)=>'>'+sw(x)+'<').replace(/(placeholder|title|aria-label)="([^"]*)"/g,(m,n,x)=>n+'="'+sw(x)+'"')}
export function render(){document.getElementById('app').innerHTML=localize((V[S.route]||V.welcome)())}
export function refresh(){const a=document.activeElement;if(S.route==='chat'){const r=document.getElementById('msgs');if(r&&V.chatMsgs){const nb=r.scrollHeight-r.scrollTop-r.clientHeight<90;r.innerHTML=localize(V.chatMsgs());if(nb)r.scrollTop=r.scrollHeight}return}if(S.route==='search'){const r=document.getElementById('res');if(r&&V.searchResults)r.innerHTML=localize(V.searchResults());return}
 if(['splash','login','register','add','terms'].includes(S.route))return;if(a&&/INPUT|TEXTAREA|SELECT/.test(a.tagName)&&document.getElementById('app').contains(a))return;render()}

/* ===== Roles and permissions ===== */
export const isUser=()=>!!S.user&&(S.user.role==='customer'||S.user.role==='owner');
export const isStaff=()=>S.user&&(S.user.role==='admin'||S.user.role==='founder');
export const isFounder=()=>S.user&&S.user.role==='founder';
export function can(p){if(!S.user)return false;if(S.user.role==='founder')return true;return S.user.role==='admin'&&!!(S.user.perms||{})[p]}
export const PERMS=[['listings','Listings'],['users','Users'],['reports','Reports'],['plans','Plans'],['payments','Payments'],['notify','Notifications']];

/* ===== Data layer: Firestore listeners fill a local cache; DB.save() writes changed documents back ===== */
const COLS=['listings','enquiries','reports','notifs','payments','plans'];
export const onErr=e=>{const ref=Math.random().toString(36).slice(2,8).toUpperCase();console.error('[REDACTED]',ref,(e&&e.code)||'error');toast('Could not save. Check internet or permission. Ref '+ref)};
const AE={'auth/invalid-credential':'Wrong email or password','auth/email-already-in-use':'Account already exists','auth/weak-password':'Password must be 8+ characters','auth/invalid-email':'Invalid email','auth/network-request-failed':'No internet','auth/popup-closed-by-user':'Sign-in cancelled','auth/cancelled-popup-request':'Sign-in cancelled','auth/popup-blocked':'Popup was blocked. Allow popups and try again.','auth/unauthorized-domain':'Google login is not allowed on this website yet. Use email login.','auth/operation-not-allowed':'Email or Google login is not enabled yet.','auth/too-many-requests':'Too many tries. Wait a few minutes.','auth/missing-email':'Enter email','auth/missing-password':'Enter password','auth/internal-error':'Login failed. Try again.','auth/user-disabled':'This account is blocked. Contact support.'};
export const aerr=e=>{const ref=Math.random().toString(36).slice(2,8).toUpperCase();const code=(e&&e.code)||'';console.error('[REDACTED]',ref,code||'error');toast(t(AE[code])||(t('Something went wrong')+'. '+t('Ref')+' '+ref+(code?' ('+code.replace('auth/','')+')':'')))};
export const DB={last:{},mem:{users:[],listings:[],enquiries:[],messages:[],reports:[],notifs:[],payments:[],plans:[],adminLogs:[],settings:{freeDays:90,maxFree:0,upi:'',payNote:''}},
 load(){return this.mem},
 save(){COLS.forEach(c=>{const cur=new Map(this.mem[c].map(d=>[d.id,JSON.stringify(d)]));
  cur.forEach((j,id)=>{if(this.last[c+'/'+id]!==j){this.last[c+'/'+id]=j;if(c==='listings')syncListing(this.mem.listings.find(x=>x.id===id));setDoc(doc(fdb,c,id),JSON.parse(j)).catch(onErr)}});
  Object.keys(this.last).filter(k=>k.startsWith(c+'/')).forEach(k=>{const id=k.slice(c.length+1);if(!cur.has(id)){delete this.last[k];deleteDoc(doc(fdb,c,id)).catch(onErr)}})})}};
export const db=()=>DB.mem;
const SRC={},U={own:null,profiles:[],all:[]};let UNSUBS=[];
function setSrc(col,key,snap){(SRC[col]=SRC[col]||{})[key]=snap.docs.map(d=>({...d.data(),id:d.id}));rebuild(col)}
function rebuild(col){const m=new Map();Object.keys(SRC[col]||{}).sort((a,b)=>(a.startsWith('s:')?0:1)-(b.startsWith('s:')?0:1)).forEach(k=>SRC[col][k].forEach(d=>m.set(d.id,d)));DB.mem[col]=[...m.values()];
 Object.keys(DB.last).filter(k=>k.startsWith(col+'/')).forEach(k=>delete DB.last[k]);DB.mem[col].forEach(d=>DB.last[col+'/'+d.id]=JSON.stringify(d));refresh()}
function rebuildUsers(){const m=new Map();U.profiles.forEach(p=>m.set(p.id,{id:p.id,name:p.name,verified:!!p.verified,showPhone:p.showPhone!==false,mobile:'',brokerUntil:p.brokerUntil||0}));
 U.all.forEach(u=>m.set(u.id,{...m.get(u.id),...u}));if(U.own)m.set(U.own.id,{...m.get(U.own.id),...U.own});DB.mem.users=[...m.values()];refresh()}
export const me=()=>S.user?db().users.find(u=>u.id===S.user.id):null;
export const userById=id=>db().users.find(u=>u.id===id);

function listen(uid,role,perms){UNSUBS.forEach(u=>u());UNSUBS=[];DB.mem.messages=[];Object.keys(SRC).forEach(k=>delete SRC[k]);U.own=null;U.all=[];
 const C=n=>collection(fdb,n),on=(q,f)=>UNSUBS.push(onSnapshot(q,f,e=>console.error('listen',(e&&e.code)||'error')));
 const staff=role==='admin'||role==='founder',pm=p=>role==='founder'||(role==='admin'&&!!(perms||{})[p]);
 on(C('profiles'),s=>{U.profiles=s.docs.map(d=>({...d.data(),id:d.id}));rebuildUsers();const mp=auth.currentUser&&U.profiles.find(p=>p.id===auth.currentUser.uid);if(mp&&'phone' in mp)updateDoc(doc(fdb,'profiles',mp.id),{phone:deleteField()}).catch(()=>{})});
 on(doc(fdb,'settings','main'),s=>{if(s.exists()){DB.mem.settings={...DB.mem.settings,...s.data()};refresh()}});
 on(C('plans'),s=>setSrc('plans','all',s));
 on(C('offers'),s=>setSrc('offers','all',s));
 feedStart(staff,pm);
 if(uid){
  on(doc(fdb,'users',uid),s=>{U.own=s.exists()?{...s.data(),id:uid}:null;rebuildUsers();
   if(U.own&&S.user&&S.user.id===uid&&(U.own.role!==S.user.role||JSON.stringify(U.own.perms||{})!==JSON.stringify(S.user.perms||{}))){S.user.role=U.own.role;S.user.perms=U.own.perms||{};listen(uid,S.user.role,S.user.perms);render()}});
  const to=['all',uid,role];if(staff)to.push('admin');
  on(query(C('notifs'),where('to','in',to)),s=>setSrc('notifs','n',s));
  if(role==='owner'||role==='customer'){on(query(C('listings'),where('ownerId','==',uid)),s=>setSrc('listings','mine',s));on(query(C('enquiries'),where('ownerId','==',uid)),s=>setSrc('enquiries','eo',s));on(query(C('clicks'),where('ownerId','==',uid)),s=>setSrc('clicks','mine',s));on(query(C('payments'),where('ownerId','==',uid)),s=>setSrc('payments','p',s));
   on(query(C('messages'),where('to','==',uid)),s=>setSrc('messages','in',s));on(query(C('messages'),where('from','==',uid)),s=>setSrc('messages','out',s));
   on(query(C('enquiries'),where('customerId','==',uid)),s=>setSrc('enquiries','ec',s));
   on(query(C('requests'),where('by','==',uid)),s=>setSrc('requests','mine',s))}
  if(staff){if(pm('users'))on(C('users'),s=>{U.all=s.docs.map(d=>({...d.data(),id:d.id}));rebuildUsers()});
   if(pm('reports'))on(C('reports'),s=>setSrc('reports','all',s));
   if(pm('reports'))on(C('requests'),s=>setSrc('requests','all',s));
   if(pm('listings'))on(query(C('pics'),where('status','==','pending')),s=>setSrc('pics','pending',s));
   if(pm('payments'))on(C('payments'),s=>setSrc('payments','all',s));
   if(role==='founder')on(C('adminLogs'),s=>{DB.mem.adminLogs=s.docs.map(d=>({...d.data(),id:d.id})).sort((a,b)=>b.at-a.at);refresh()})}}}
/* ===== Listing feed: 20 listings per page (limit + startAfter). Only loaded pages stay in memory. ===== */
const PAGE=20,AUTO_MAX=3;
const FEEDS={},HYD={};
export const ADMC={pending:0,live:0};
export function feedState(key){return FEEDS[key]||(FEEDS[key]={rows:[],last:null,done:false,loaded:false,busy:false,p:null,gen:0,auto:0})}
function feedQ(key,after){const c=[];
 if(key==='svc')c.push(where('status','==','approved'),where('kind','==','service'));
 else if(key==='pub'||key==='adm:expired')c.push(where('status','==','approved'));
 else if(key!=='adm:all')c.push(where('status','==',key.slice(4)));
 c.push(orderBy('created','desc'));if(after)c.push(startAfter(after));c.push(limit(PAGE));
 return query(collection(fdb,'listings'),...c)}
export function feedMore(key='pub'){const f=feedState(key);if(f.p)return f.p;if(f.done)return Promise.resolve();
 const g=f.gen;f.busy=true;
 f.p=getDocs(feedQ(key,f.last)).then(s=>{if(g!==f.gen)return;
   const seen=new Set(f.rows.map(r=>r.id));
   s.docs.forEach(d=>{if(!seen.has(d.id)){seen.add(d.id);f.rows.push({...d.data(),id:d.id})}});
   if(s.docs.length)f.last=s.docs[s.docs.length-1];
   f.done=s.docs.length<PAGE;f.loaded=true;f.busy=false;f.p=null;
   (SRC.listings=SRC.listings||{})['s:'+key]=f.rows;rebuild('listings');
 },e=>{if(g!==f.gen)return;console.error('[REDACTED]',(e&&e.code)||'error');f.busy=false;f.p=null;f.loaded=true;toast('Listings लोड झाली नाहीत. Internet तपासा.');refresh()});
 return f.p}
export function feedReset(key){const f=feedState(key);f.gen++;f.rows=[];f.last=null;f.done=false;f.loaded=false;f.busy=false;f.p=null;f.auto=0;
 if(SRC.listings){delete SRC.listings['s:'+key];rebuild('listings')}}
export function feedAuto(key,have,need){const f=feedState(key);if(f.done||f.busy||have>=need||f.auto>=AUTO_MAX)return;f.auto++;feedMore(key)}
export async function feedAwait(key,have,need){for(let i=0;i<=AUTO_MAX;i++){const f=feedState(key);if(f.done||have()>=need)return;await feedMore(key)}}
export function feedBtn(key){const f=feedState(key);
 if(!f.loaded||f.busy)return '<div class="feed-load"><span class="spin"></span>'+t('Loading…')+'</div>';
 if(f.done)return f.rows.length?`<div class="feed-end">${t('All listings shown')}</div>`:'';
 return `<button class="btn ghost full feed-more" data-act="feedmore" data-v="${key}">${LANG==='mr'?`आणखी ${PAGE} listings दाखवा`:`Show ${PAGE} more listings`}</button>`}
export function admCounts(){return getCountFromServer(query(collection(fdb,'listings'),where('status','==','pending'))).then(a=>{ADMC.pending=a.data().count;refresh()}).catch(e=>console.error('[REDACTED]',(e&&e.code)||'error'))}
function counts(admin){
 getCountFromServer(query(collection(fdb,'listings'),where('status','==','approved'),where('expiresAt','>',now()))).then(a=>{ADMC.live=a.data().count;refresh()}).catch(e=>console.error('[REDACTED]',(e&&e.code)||'error'));
 if(admin)admCounts()}
function feedStart(staff,pm){Object.keys(FEEDS).forEach(k=>feedReset(k));Object.keys(HYD).forEach(k=>delete HYD[k]);
 feedMore('pub');feedMore('svc');counts(staff&&pm('listings'))}
export const hydState=id=>HYD[id]||'';
/* listings that are not loaded yet (favourites, enquiries, offers, a shared link): fetch them by id, once */
export function needIds(ids){const have=new Set(DB.mem.listings.map(l=>l.id));
 const miss=[...new Set((ids||[]).filter(Boolean))].filter(id=>!have.has(id)&&!HYD[id]);
 if(!miss.length)return;miss.forEach(id=>HYD[id]='loading');
 Promise.all(miss.map(id=>getDoc(doc(fdb,'listings',id)).then(s=>{HYD[id]='done';return s.exists()?{...s.data(),id:s.id}:null},()=>{HYD[id]='done';return null})))
  .then(rs=>{const ok=rs.filter(Boolean);
   if(ok.length){SRC.listings=SRC.listings||{};SRC.listings['s:hyd']=[...(SRC.listings['s:hyd']||[]),...ok];rebuild('listings')}else refresh()})}
/* keep every loaded copy of a listing pointing at the same object, so an admin or owner change is never undone by an older copy */
export function syncListing(l){Object.values(SRC.listings||{}).forEach(a=>{const i=a.findIndex(x=>x.id===l.id);if(i>=0)a[i]=l})}
export function dropListing(id){Object.values(SRC.listings||{}).forEach(a=>{for(let i=a.length-1;i>=0;i--)if(a[i].id===id)a.splice(i,1)})}
A.feedmore=b=>{const k=b.dataset.v;feedState(k).auto=0;feedMore(k)};
A.feedrefresh=b=>{const k=b.dataset.v;feedReset(k);feedMore(k);if(k.startsWith('adm:'))admCounts()};
let HIDDEN_AT=0;
if(typeof document!=='undefined')document.addEventListener('visibilitychange',()=>{
 if(document.visibilityState==='hidden'){HIDDEN_AT=Date.now();return}
 if(HIDDEN_AT&&Date.now()-HIDDEN_AT>5*60*1000){HIDDEN_AT=0;['pub','svc'].forEach(k=>{feedReset(k);feedMore(k)})}});
export function notify(to,text){const id=uid();const n={id,to,text:String(text).slice(0,280),from:S.user?S.user.id:'',date:now()};DB.mem.notifs.unshift(n);DB.last['notifs/'+id]=JSON.stringify(n);setDoc(doc(fdb,'notifs',id),n).catch(onErr)}
export function logAct(action,target,detail){if(!isStaff())return;const id=uid();setDoc(doc(fdb,'adminLogs',id),{by:S.user.id,byName:(me()||{}).name||'',role:S.user.role,action,target:target||'',detail:String(detail||'').slice(0,200),at:now()}).catch(e=>console.error('[REDACTED]',(e&&e.code)||'error'))}

/* ===== Listing helpers ===== */
export const expAt=l=>l.expiresAt||((l.created||0)+30*DAY);
export const isLive=l=>l.status==='approved'&&expAt(l)>now();
export const isFeat=l=>(l.featuredUntil||0)>now()&&isLive(l);
export const liveOffers=()=>{needIds((DB.mem.offers||[]).filter(o=>o.expiresAt>now()).map(o=>o.listingId));return (DB.mem.offers||[]).filter(o=>o.expiresAt>now()&&db().listings.some(l=>l.id===o.listingId&&isLive(l))).sort((a,b)=>(b.created||0)-(a.created||0))};
export const daysLeft=l=>Math.ceil((expAt(l)-now())/DAY);
export const distOf=l=>l.district||districtOfCity(l.city)||'';
export const placeOf=l=>[l.area,l.city,distOf(l)!==l.city?distOf(l):''].filter(Boolean).join(', ');
export function stateOf(l){if(l.status==='approved'&&expAt(l)<=now())return'expired';return l.status||'pending'}
export const statusPill=l=>{const s=stateOf(l);const m={pending:['warn','Pending'],approved:['ok','Approved'],rejected:['bad','Rejected'],suspended:['bad','Suspended'],expired:['warn','Expired']}[s]||['','?'];return `<span class="pill ${m[0]}">${t(m[1])}</span>`};
export function ph(l){const sv=l.kind==='service';const c1=sv?'#8A6530':'#1F4D3A',c2=sv?'#D2B07A':'#2F6A52';
 const s=`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 320 180"><defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${c1}"/><stop offset="1" stop-color="${c2}"/></linearGradient></defs><rect width="320" height="180" fill="url(#g)"/><g fill="none" stroke="#fff" stroke-opacity=".85" stroke-width="5" stroke-linejoin="round"><path d="M110 105l50-42 50 42v38h-100z"/><path d="M148 143v-24h24v24"/></g></svg>`;
 return 'data:image/svg+xml;utf8,'+encodeURIComponent(s)}
// Only our own compressed images (data:image/...) or https links may be used as <img src>. Anything else is dropped.
export const safeSrc=u=>(typeof u==='string'&&(/^data:image\/(png|jpe?g|webp|gif);base64,[A-Za-z0-9+\/=]+$/.test(u)||/^https:\/\/[^\s"'<>]+$/.test(u)))?u:'';
export const imgs=l=>{const a=(l.photos&&l.photos.length?l.photos:[]).map(safeSrc).filter(Boolean);return a.length?a:[ph(l)]};

/* ===== Icons and shared layout pieces ===== */
const IC={
tag:'M20.59 13.41l-7.17 7.17a2 2 0 0 1-2.83 0L2 12V2h10l8.59 8.59a2 2 0 0 1 0 2.82z',store:'M3 9l1-5h16l1 5M4 9v11h16V9M9 20v-6h6v6',home:'M3 11l9-8 9 8v9a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1z',search:'M11 4a7 7 0 1 0 0 14 7 7 0 0 0 0-14zm9 16l-4-4',heart:'M12 21s-8-5.2-8-11a4.6 4.6 0 0 1 8-3 4.6 4.6 0 0 1 8 3c0 5.8-8 11-8 11z',chat:'M4 5h16v11H9l-5 4z',user:'M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8zm-8 9a8 8 0 0 1 16 0',list:'M5 6h14M5 12h14M5 18h14',plus:'M12 5v14M5 12h14',chart:'M5 20V10m7 10V4m7 16v-7'};
export const ic=(n,f)=>`<svg viewBox="0 0 24 24" fill="${f?'currentColor':'none'}" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="${IC[n]}"/></svg>`;
const chatKey=()=>'rm_chat_seen_'+(S.user?S.user.id:'');
const chatSeen=()=>{try{return JSON.parse(localStorage.getItem(chatKey())||'{}')}catch(e){return{}}};
const inMsgs=()=>S.user?db().messages.filter(m=>m.to===S.user.id):[];
export const threadUnread=enq=>{const s=chatSeen()[enq]||0;return inMsgs().filter(m=>m.enq===enq&&m.date>s).length};
export const chatUnread=()=>{const s=chatSeen();return inMsgs().filter(m=>m.date>(s[m.enq]||0)).length};
export const markChatSeen=enq=>{const mx=Math.max(0,...inMsgs().filter(m=>m.enq===enq).map(m=>m.date));const s=chatSeen();if((s[enq]||0)>=mx)return;s[enq]=mx;try{localStorage.setItem(chatKey(),JSON.stringify(s))}catch(e){}};
const seenKey=()=>'rm_enq_seen_'+(S.user?S.user.id:'');
export const verifyBadge=()=>{const u=me()||{};return u.verified?`<div class="vbadge">✔ ${t('Verified')} · ${t('Your ad will show the Verified tag')}</div>`:`<div class="vbadge off">${t('Verification pending')} · ${t('Admin will verify you before the ad goes live')}</div>`};
export const needMobile=u=>(u&&!u.mobile&&(u.role==='customer'||u.role==='owner'))?`<div class="note" style="margin:10px 0">${t('Add your mobile number so owners can call or WhatsApp you.')} <button class="btn navy sm" data-act="go" data-r="profile">${t('Add mobile number')}</button></div>`:'';
export const AMEN=[['pet','Pet friendly'],['power','Power backup'],['water','Water supply'],['balcony','Balcony']];
export const recommendL=(id,arr)=>updateDoc(doc(fdb,'listings',id),{recs:arr});
export async function qnaFor(id){const s=await getDocs(query(collection(fdb,'qna'),where('listingId','==',id)));return s.docs.map(d=>({...d.data(),id:d.id})).sort((a,b)=>(a.date||0)-(b.date||0))}
export const qnaSave=q=>setDoc(doc(fdb,'qna',q.id),q);
export const qnaAnswer=(id,a)=>updateDoc(doc(fdb,'qna',id),{a,answeredAt:now()});
export async function picsFor(id){const s=await getDocs(query(collection(fdb,'pics'),where('listingId','==',id),where('status','==','approved')));return s.docs.map(d=>({...d.data(),id:d.id}))}
export const picSave=p=>setDoc(doc(fdb,'pics',p.id),p);
export function shrinkImg(file){return new Promise(res=>{const r=new FileReader();r.onload=()=>{const im=new Image();im.onload=()=>{const c=document.createElement('canvas');const k=Math.min(1,800/im.width);c.width=im.width*k;c.height=im.height*k;c.getContext('2d').drawImage(im,0,0,c.width,c.height);res(c.toDataURL('image/jpeg',.6))};im.onerror=()=>res(null);im.src=r.result};r.onerror=()=>res(null);r.readAsDataURL(file)})}
export async function revsFor(id){const s=await getDocs(query(collection(fdb,'reviews'),where('listingId','==',id)));return s.docs.map(d=>({...d.data(),id:d.id})).sort((a,b)=>(b.date||0)-(a.date||0))}
export async function saveRev(data){await setDoc(doc(fdb,'reviews',data.id),data)}
export const newEnq=()=>{if(!isUser())return 0;let s=0;try{s=+localStorage.getItem(seenKey())||0}catch(e){}
 return db().enquiries.filter(e=>e.ownerId===S.user.id&&e.date>s).length};
export const markEnqSeen=()=>{try{localStorage.setItem(seenKey(),String(Date.now()))}catch(e){}};
export const unread=()=>S.user?db().notifs.filter(n=>n.date>(S.user.seen||0)).length:0;
export function topbar(title,opt={}){return `<div class="top">${opt.back?'<button data-act="back" aria-label="Back">←</button>':''}<h2>${opt.html?title:esc(title)}</h2>${opt.extra||''}${opt.bell!==false&&S.user?`<button data-act="go" data-r="notifs" aria-label="Notifications">${unread()?'● ':''}🔔</button>`:''}<button data-act="lang">${LANG==='en'?'मराठी':'EN'}</button></div>`}
export function nav(){const u=S.user;if(!u||isStaff())return'';
 const items=[['home','home','Explore','शोधा'],['offers','tag','Offers','ऑफर्स'],['favs','heart','Saved','जतन'],['dash','chart','Activity','माझी जागा'],['profile','user','Profile','प्रोफाइल']];
 return `<nav class="bn">${items.map(i=>`<button class="${S.route===i[0]?'on':''}" data-act="nav" data-r="${i[0]}">${ic(i[1])}<span>${LANG==='mr'?i[3]:i[2]}</span>${(i[0]==='dash'&&newEnq())?'<i class="dot"></i>':''}</button>`).join('')}</nav>`}
export function card(l){const fav=me()?.saved?.includes(l.id);const svc=l.kind==='service';const feat=isFeat(l);
 const meta=svc?(l.cat==='svc_travel'&&l.tfrom?`${l.tfrom} → ${l.tto||''}`:(l.subs||[]).slice(0,2).map(x=>subName(l.cat,x)).join(' · ')):[l.bhk?l.bhk+' BHK':'',l.furn?esc(l.furn):'',l.carpet?l.carpet+' sq ft':''].filter(Boolean).join(' · ');
 return `<article class="card pc${feat?' is-feat':''}" data-act="open" data-id="${l.id}"><div class="im"><img src="${imgs(l)[0]}" alt="" loading="lazy"><span class="shade"></span>
 ${l.cat==='svc_biz'&&!l.rent?'':`<span class="ptag">${svc&&l.cat!=='svc_sell'?t('From')+' ':''}${inr(l.rent)}<small>${svc?esc(t(l.unit||'')):(l.purpose==='sell'?'':'/'+t('mo'))}</small></span>`}
 ${feat?`<span class="pill or fe">★ ${t('Featured')}</span>`:''}${isUser()?`<button class="heart" data-act="fav" data-id="${l.id}" aria-label="Favourite">${ic('heart',fav)}</button>`:''}${svc?'':`<span class="ltag">${l.avail===false&&l.purpose!=='sell'?t('Rented out'):l.purpose==='sell'?t('For sale'):l.purpose==='pg'?t('PG'):t('For rent')}</span>`}</div>
 <div class="pad"><div class="kind">${esc(catName(l.cat))}</div><div class="ttl">${esc(l.title)}</div>
 <div class="loc">📍 ${esc(placeOf(l))}${userById(l.ownerId)?.verified?' <span class="vtag">✔ '+t('Verified')+'</span>':''}</div>
 <div class="foot">${meta?`<span>${esc(meta)}</span>`:'<span></span>'}${svc?'':`<span class="dep">${t('Deposit')} ${inr(l.deposit)}</span>`}</div></div></article>`}
export const list=ls=>ls.length?`<div class="grid">${ls.map(card).join('')}</div>`:`<div class="empty">${t('No properties found')}</div>`;
export function selectHtml(id,opts,cur,allLabel){return `<select id="${id}">${allLabel!==undefined?`<option value="">${esc(allLabel)}</option>`:''}${opts.map(o=>{const v=Array.isArray(o)?o[0]:o,l=Array.isArray(o)?o[1]:o;return `<option value="${esc(v)}" ${String(cur)===String(v)?'selected':''}>${esc(l)}</option>`}).join('')}</select>`}

/* ===== Login, registration, sessions ===== */
const portalOk=(role,portal)=>portal==='admin'?(role==='admin'||role==='founder'):(role==='customer'||role==='owner');
export const TERMS_VERSION='2026-12-14';
/* Payments are off for the Play Store build. Turn on only after Play Billing is set up. */
export const PAYMENTS_ON=false;
async function startSession(uid){const s=await getDoc(doc(fdb,'users',uid));
 if(!s.exists()){await signOut(auth);toast('Account not found. Please register.');return}
 const u=s.data();
 if(u.blocked){await signOut(auth);toast('This account is blocked.');return}
 const staffAcc=u.role==='admin'||u.role==='founder';
 if(!!window.__ADMIN!==staffAcc){S.expect=null;await signOut(auth);toast(window.__ADMIN?'This is not an admin account.':'Admin accounts must use the admin link.');return}
 if(S.expect==='admin'&&!portalOk(u.role,'admin')){S.expect=null;await signOut(auth);toast('This is not an admin account.');return}
 S.expect=null;S.user={id:uid,role:u.role,perms:u.perms||{},seen:0,termsVersion:u.termsVersion||''};listen(uid,u.role,S.user.perms);S.hist=[];
 if(needsTerms())go('terms',{},false);else go(home(),{},false)}
export const needsTerms=()=>!!S.user&&(S.user.role==='customer'||S.user.role==='owner')&&S.user.termsVersion!==TERMS_VERSION;
async function googleLogin(){S.registering=true;try{const c=await signInWithPopup(auth,new GoogleAuthProvider());const id=c.user.uid;const s=await getDoc(doc(fdb,'users',id));
 if(!s.exists()){const name=c.user.displayName||'User';const role='customer';await setDoc(doc(fdb,'users',id),{name,mobile:'',email:c.user.email||'',role,blocked:false,saved:[],createdAt:now()});await setDoc(doc(fdb,'profiles',id),{name,verified:false})}
 S.registering=false;await startSession(id)}catch(err){S.registering=false;aerr(err)}}

const SPLASH_TILES=[['🏠','घर भाड्याने'],['💰','घर विक्री'],['🛒','किराणा'],['💼','व्यवसाय'],['🏪','दुकान'],['🍽️','हॉटेल']];
V.splash=()=>`<div class="splash" data-act="skipsplash"><div class="logo"><svg width="44" height="44" viewBox="0 0 24 24" fill="none" stroke="#fff" stroke-width="2" stroke-linejoin="round"><path d="M3 11l9-8 9 8v9H3z"/><path d="M10 20v-6h4v6"/></svg></div><h1 class="brand brand-xl">घरदार</h1><p style="opacity:.85;margin:0">${t('Find Your Space. Rent With Confidence.')}</p><div class="st-grid">${SPLASH_TILES.map(([i,l],k)=>`<div class="st" style="animation-delay:${0.35+k*0.18}s"><span class="st-i">${i}</span><span class="st-l">${l}</span></div>`).join('')}</div><small class="st-skip">${t('Tap to skip')}</small></div>`;
A.skipsplash=()=>{if(S.route==='splash')go(S.user?home():'welcome',{},false)};
V.welcome=()=>`<div class="wtop"><div class="wlogo"><i></i><span class="brand">घरदार</span></div>
<div class="wbanner"><div class="wbt"><h1>${t('Everything You Need, All in One Place.')}</h1><p>${t('Your city, every need, your trusted digital place.')}</p></div>
<svg class="wart" viewBox="0 0 120 96" aria-hidden="true"><path d="M60 8 L108 46 H96 V88 H24 V46 H12 Z" fill="#fff" opacity=".95"/><rect x="50" y="60" width="20" height="28" rx="3" fill="#e8741a"/><rect x="34" y="52" width="12" height="12" rx="2" fill="#1F4D3A"/><rect x="74" y="52" width="12" height="12" rx="2" fill="#1F4D3A"/><circle cx="92" cy="18" r="5" fill="#f6b15c"/><path d="M84 30 l14 -14" stroke="#f6b15c" stroke-width="3" stroke-linecap="round"/></svg></div>
<form id="wsearch" class="wsearch" autocomplete="off"><input id="wq" name="q" placeholder="${t('Search place, city or area')}" aria-label="${t('Search place, city or area')}"><button class="btn navy" type="submit">${t('Search')}</button></form>
<div class="wquick"><button class="chip" data-act="go" data-r="map">${lic('pin',16)} ${t('View on map')}</button><button class="chip" data-act="go" data-r="madat">${lic('help',16)} मदत</button><button class="chip" data-act="svc" data-v="svc_repair">${lic('svc_repair',16)} ${t('Home repair and maintenance')}</button></div>
</div>
<main class="wmenu">
<button class="mcard" data-act="guest"><span class="mi">${lic('home')}</span><span class="mt"><b>${t('Search rental homes')}</b><small>${t('Room, flat, PG, hostel, shop, office')}</small></span><span class="ma">›</span></button>
<button class="mcard" data-act="postad"><span class="mi">${lic('post')}</span><span class="mt"><b>${t('Post or manage listing')}</b><small>${t('List your home or service')}</small></span><span class="ma">›</span></button>
<button class="mcard" data-act="svc" data-v="svc_repair"><span class="mi">${lic('svc_repair')}</span><span class="mt"><b>${t('Home repair and maintenance')}</b><small>${t('Plumber, electrician, painting, carpenter')}</small></span><span class="ma">›</span></button>
<button class="mcard" data-act="svc" data-v="svc_clean"><span class="mi">${lic('svc_clean')}</span><span class="mt"><b>${t('Cleaning')}</b><small>${t('Home, water tank, kitchen, bathroom')}</small></span><span class="ma">›</span></button>
<button class="mcard" data-act="svc" data-v="svc_shift"><span class="mi">${lic('svc_shift')}</span><span class="mt"><b>${t('Home shifting')}</b><small>${t('Local and long distance, tempo, labour')}</small></span><span class="ma">›</span></button>
<button class="mcard" data-act="svc" data-v="svc_event"><span class="mi">${lic('svc_event')}</span><span class="mt"><b>${t('Event management')}</b><small>${t('Mandap, lighting, catering, decoration')}</small></span><span class="ma">›</span></button>
<button class="mcard" data-act="svc" data-v="svc_furn"><span class="mi">${lic('svc_furn')}</span><span class="mt"><b>${t('Furniture on rent')}</b><small>${t('Bed, sofa, fridge, washing machine')}</small></span><span class="ma">›</span></button>
<button class="mcard" data-act="guide"><span class="mi">${lic('guide')}</span><span class="mt"><b>${t('City guide')}</b><small>${t('Emergency numbers and move-in checklist')}</small></span><span class="ma">›</span></button>
<button class="mcard" data-act="go" data-r="map"><span class="mi">${lic('pin')}</span><span class="mt"><b>${t('View on map')}</b><small>${t('See listings near you')}</small></span><span class="ma">›</span></button>
<div class="wacc"><b>${t('Already have an account?')}</b><div class="row"><button class="btn navy" data-act="portal" data-p="customer">${t('Log in')}</button><button class="btn ghost" data-act="go" data-r="register">${t('Register')}</button></div></div>
${window.__ip?'<button class="btn navy full" data-act="install">Install GharDar on this phone</button>':''}
<p class="muted wfoot">${t('Free to browse.')} · vk2340151@gmail.com</p>
</main>`;
V.login=()=>{const p=S.portal;const isAdmin=p==='admin';const title=isAdmin?t('Founder / Admin login'):t('Log in');
 const G='<svg width="18" height="18" viewBox="0 0 48 48" aria-hidden="true"><path fill="#EA4335" d="M24 9.5c3.5 0 6.6 1.2 9 3.5l6.7-6.7C35.6 2.5 30.2 0 24 0 14.6 0 6.5 5.4 2.6 13.3l7.8 6C12.3 13.4 17.7 9.5 24 9.5z"/><path fill="#4285F4" d="M46.5 24.5c0-1.6-.1-3.1-.4-4.5H24v9h12.7c-.6 3-2.3 5.5-4.8 7.2l7.5 5.8c4.4-4.1 7-10.1 7-17.5z"/><path fill="#FBBC05" d="M10.4 28.7c-.5-1.4-.8-2.9-.8-4.7s.3-3.3.8-4.7l-7.8-6C.9 16.5 0 20.1 0 24s.9 7.5 2.6 10.7l7.8-6z"/><path fill="#34A853" d="M24 48c6.5 0 12-2.1 16-5.8l-7.5-5.8c-2.1 1.4-4.8 2.3-8.5 2.3-6.3 0-11.7-4.2-13.6-9.9l-7.8 6C6.5 42.6 14.6 48 24 48z"/></svg>';
 return topbar(title,{back:1,bell:false})+`<main class="auth">
 <div class="auth-hero"><div class="auth-logo"><svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="#fff" stroke-width="2" stroke-linejoin="round" aria-hidden="true"><path d="M3 11l9-8 9 8v9H3z"/><path d="M10 20v-6h4v6"/></svg></div>
 <h2>${isAdmin?t('Founder / Admin login'):t('Welcome back')}</h2>
 <p>${isAdmin?t('Only the Founder and admins can log in here.'):t('Log in to post, enquire and chat.')}</p></div>
 <div class="auth-card">
  <form id="fLogin" class="grid">
   <label>${t('Email')}<input id="lid" type="email" autocomplete="username" placeholder="you@example.com" required></label>
   <label>${t('Password')}<input id="lpw" type="password" autocomplete="current-password" required></label>
   <button class="btn full auth-btn">${t('Log in')}</button>
  </form>
  <button class="link auth-link" data-act="forgot">${t('Forgot password?')}</button>
  ${!isAdmin?`<div class="auth-or"><span>${t('or')}</span></div>
  <button class="btn auth-google" data-act="google">${G}<span>${t('Continue with Google')}</span></button>
  <p class="auth-foot">${t('New here?')} <button class="link" data-act="go" data-r="register">${t('Register')}</button></p>`
  :`<div class="note">${t('Admin accounts are created only by the Founder. There is no public admin registration.')}</div>`}
 </div>${isAdmin?'':`<p class="auth-terms">${t('By continuing you accept our')} <a href="terms.html" target="_blank" rel="noopener">${t('Terms of Use')}</a> ${t('and')} <a href="privacy.html" target="_blank" rel="noopener">${t('Privacy Policy')}</a>.</p>`}
 </main>`};
V.register=()=>topbar(t('Register'),{back:1,bell:false})+`<main><form id="fReg" class="grid"><label>${t('Full name')}<input id="rname" required></label><label>${t('Mobile number')}<div class="row" style="flex-wrap:nowrap"><span class="pill">+91</span><input id="rmob" inputmode="numeric" maxlength="10" pattern="[6-9][0-9]{9}" required></div></label>
<label>${t('Email')}<input id="rmail" type="email" required></label><label>${t('Password')}<input id="rpw" type="password" minlength="8" required></label><button class="btn full">${t('Register')}</button></form></main>`;

A.portal=b=>{S.portal=b.dataset.p;go('login')};
A.postad=()=>{if(S.user)go('dash');else{S.portal='customer';go('login')}};
A.guest=()=>go('home');
A.install=async()=>{const e=window.__ip;if(!e)return;e.prompt();try{await e.userChoice}catch(x){}window.__ip=null;render()};
A.go=b=>go(b.dataset.r);
A.nav=b=>go(b.dataset.r);
A.back=()=>back();
A.lang=()=>toggleLang();
A.setlang=b=>{if(LANG!==b.dataset.v)toggleLang()};
A.theme=b=>{setTheme(b.dataset.v);render()};
A.logout=()=>signOut(auth);
A.google=()=>googleLogin();
const loginTries=[],resetTries=[];
const hit=(list,max,win)=>{const n=Date.now();while(list.length&&n-list[0]>win)list.shift();if(list.length>=max)return false;list.push(n);return true};
A.forgot=()=>{if(!hit(resetTries,3,3600000)){toast('Too many reset requests. Try again after an hour.');return}const em=document.getElementById('lid')?.value.trim();if(!em){toast('Type your email first');return}sendPasswordResetEmail(auth,em).then(()=>toast('Reset link sent to your email')).catch(()=>toast('Could not send reset link'))};
F.fLogin=async()=>{if(!hit(loginTries,5,60000)){toast('Too many attempts. Wait one minute and try again.');return}S.expect=S.portal==='admin'?'admin':null;try{await signInWithEmailAndPassword(auth,document.getElementById('lid').value.trim().toLowerCase(),document.getElementById('lpw').value)}catch(err){S.expect=null;aerr(err)}};
const OTP_URL='https://muddy-bonus-a7b1rentmitra-otp.inoxmine.workers.dev';
const otpCall=async(path,body)=>{try{const r=await fetch(OTP_URL+path,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(body)});return await r.json()}catch(e){return{ok:false,msg:'network'}}};
const OTP_ERR={'wait 1 minute':'Wait 1 minute, then try again','daily limit':'OTP limit reached for today','wrong otp':'Wrong OTP','otp expired':'OTP expired. Tap Register for a new one','too many tries':'Too many wrong tries. Try after 5 minutes','sms failed':'SMS could not be sent'};
let otpOk='',otpBusy=false;
const otpStep=async m=>{
 if(otpOk===m)return true;
 if(otpBusy)return false;otpBusy=true;
 try{let box=document.getElementById('rotp');const code=box?box.value.trim():'';
  if(box&&box.dataset.m===m&&code){const r=await otpCall('/verify',{mobile:m,otp:code});
   if(r.ok){otpOk=m;return true}
   if(r.msg==='otp expired')box.value='';
   toast(t(OTP_ERR[r.msg]||'Could not verify. Try again'));return false}
  const r=await otpCall('/send',{mobile:m});
  if(!r.ok){toast(t(OTP_ERR[r.msg]||'Could not verify. Try again'));return false}
  if(!box){const l=document.createElement('label');l.textContent=t('Enter the OTP sent by SMS');box=document.createElement('input');box.id='rotp';box.inputMode='numeric';box.maxLength=6;box.autocomplete='one-time-code';l.appendChild(box);document.querySelector('#fReg button.btn').before(l)}
  box.dataset.m=m;box.value='';box.focus();toast(t('OTP sent. Type it and tap Register again'));return false
 }finally{otpBusy=false}};
F.fReg=async()=>{const g=id=>document.getElementById(id).value.trim();const m=g('rmob'),em=g('rmail').toLowerCase(),role='customer',name=g('rname');if(!await otpStep(m))return;S.registering=true;
 try{const c=await createUserWithEmailAndPassword(auth,em,document.getElementById('rpw').value);const id=c.user.uid;
  await setDoc(doc(fdb,'users',id),{name,mobile:m,email:em,role,blocked:false,saved:[],createdAt:now()});await setDoc(doc(fdb,'profiles',id),{name,verified:false});
  S.registering=false;toast('Registered');await startSession(id)}catch(err){S.registering=false;aerr(err)}};

/* ===== Shared screens ===== */
V.profile=()=>{const u=me();if(!u)return V.welcome();const roleName={customer:t('Member'),owner:t('Member'),admin:'Admin',founder:'Founder'}[u.role];
 const grp=(h,body)=>`<section class="pro-grp"><h4>${h}</h4><div class="pro-list">${body}</div></section>`;
 const row=(act,ic,label)=>`<button class="pro-row" data-act="go" data-r="${act}"><span class="pro-ic">${ic}</span><span class="pro-lbl">${label}</span><span class="pro-arr">›</span></button>`;
 const actRow=(act,ic,label)=>`<button class="pro-row" data-act="${act}"><span class="pro-ic">${ic}</span><span class="pro-lbl">${label}</span><span class="pro-arr">›</span></button>`;
 const canDel=u.role==='customer'||u.role==='owner';
 return topbar(t('Profile'))+`<main>
 <div class="pro-card"><span class="pro-av">${esc((u.name||'U').trim().charAt(0).toUpperCase())}</span><div style="min-width:0"><b>${esc(u.name)}</b><div class="muted">${roleName} · ${t('Signed in')}${u.city?' · '+esc(u.city):''}${u.verified?' · ✔ '+t('Verified owner'):''}</div><div class="muted" style="overflow-wrap:anywhere">${esc(u.email)}</div></div></div>
 <div class="pro-lang"><span class="pro-lbl">${t('Language')}</span><div class="dseg" role="tablist">${[['mr','मराठी'],['en','English']].map(([v,l])=>`<button type="button" class="${LANG===v?'on':''}" data-act="setlang" data-v="${v}">${l}</button>`).join('')}</div></div>
 ${grp(t('My listings'),row('listings','📋',t('Listings and services'))+row('listings','✔️',t('Mark rented or sold'))+row('search','🔖',t('Saved searches')))}
 ${grp(t('Help and legal'),row('guide','🗺️',t('City guide'))+actRow('shareapp','↗',t('Share the app'))+row('privacy','📄',t('Terms and privacy'))+(canDel?row('delacc','🗑️',t('Delete account')):''))}
 ${grp(t('Account'),`<form id="fProfile" class="grid pro-form"><label>${t('Full name')}<input id="pname" value="${esc(u.name)}" required></label><label>${t('Mobile number')}<input id="pmob" inputmode="numeric" maxlength="10" value="${esc(u.mobile||'')}"></label><button class="btn full">${t('Save')}</button></form>
  ${PAYMENTS_ON&&isUser()?row('plans','💳',t('Plans and payments')):''}${row('favs','♡',t('Favourites'))}${row('myreq','📝',t('My service requests'))}${row('notifs','🔔',t('Notifications'))}`)}
 ${grp(t('Preferences'),`<div class="pro-theme"><span class="pro-lbl">${t('Theme')}</span><div class="chips">${[['system','Auto'],['light','Light'],['dark','Dark']].map(([v,l])=>`<button class="${getTheme()===v?'on':''}" data-act="theme" data-v="${v}">${t(l)}</button>`).join('')}</div></div>`)}
 ${grp(t('Support'),row('about','ℹ️',t('About us'))+row('contact','📞',t('Contact us'))+row('help','❓',t('Help and support')))}
 <button class="btn bad full pro-logout" data-act="logout">${t('Log out')}</button></main>`+nav()};
F.fProfile=async()=>{const u=me();const name=document.getElementById('pname').value.trim(),mobile=document.getElementById('pmob').value.trim();
 u.name=name;u.mobile=mobile;
 try{await updateDoc(doc(fdb,'users',u.id),{name,mobile});if(u.role==='owner'||u.role==='customer')await updateDoc(doc(fdb,'profiles',u.id),{name});toast('Saved');render()}catch(e){onErr(e)}};
V.notifs=()=>{const ns=db().notifs.slice().sort((a,b)=>b.date-a.date);setTimeout(()=>{if(S.user)S.user.seen=now()},0);
 return topbar(t('Notifications'),{back:1,bell:false})+`<main>${ns.map(n=>`<div class="card pad">${esc(n.text)}<div class="muted">${dt(n.date)}</div></div>`).join('')||'<div class="empty">—</div>'}</main>`};
V.help=()=>topbar(t('Help and support'),{back:1,bell:false})+`<main><div class="card pad"><b>How do I list a property?</b><p>Register as Property owner, tap Add Property and fill the form. The GharDar team reviews it before it appears.</p><b>Is it free for customers?</b><p>Yes. Customers never pay to browse or contact owners.</p><b>How long does a listing stay?</b><p>A free listing stays for the number of days shown on your dashboard. Use Renew on My Listings to send a renewal request to the GharDar team.</p><b>Fake listing किंवा फसवणूक असल्यास काय करावे?</b><p>Listing वर "Report listing" दाबा. Chat मध्ये असाल तर "⚠️ तक्रार करा" दाबा. पैसे दिले असतील तर लगेच 1930 वर कॉल करा आणि cybercrime.gov.in वर तक्रार करा.</p><b>कोणी त्रास देत असेल तर?</b><p>Chat मध्ये "Block" दाबा. Block केलेली व्यक्ती तुम्हाला संदेश पाठवू शकत नाही. Unblock पण करता येतं.</p><b>Account कसं हटवायचं?</b><p>Profile मध्ये जा आणि "Delete account" दाबा. अडचण आली तर email करा.</p><b>तक्रार अधिकारी · Grievance Officer</b><p>नाव: मनोज शिंदे (Manoj Shinde)<br>मोबाईल: <a href="tel:9764960123">9764960123</a><br>Email: <a href="mailto:manojshinde976496@gmail.com">manojshinde976496@gmail.com</a><br>तक्रारीची पोच 24 तासांत आणि निराकरण 15 दिवसांत.</p><b>Contact</b><p>Email: <a href="mailto:vk2340151@gmail.com">vk2340151@gmail.com</a></p><button class="btn ghost full" data-act="go" data-r="contact">${t('Contact us')}</button></div></main>`;
V.terms=()=>topbar('<span class="brand">घरदार</span>',{bell:false,html:1})+`<main class="grid">
 <div class="dhero"><h2>अटी आणि गोपनीयता</h2><div class="muted2">Terms and Privacy</div></div>
 <div class="card pad grid" style="gap:10px;font-size:14px">
 <div><b>मराठी सारांश</b></div>
 <div>• GharDar फक्त जाहिरात आणि संपर्कासाठी माध्यम आहे. भाडे करार, पैसे आणि घराची पाहणी तुम्ही स्वतः करा.</div>
 <div>• जाहिरातीतील फोटो आणि माहिती खरी असावी. खोटी किंवा फसवी जाहिरात दिल्यास ती काढली जाईल.</div>
 <div>• तुमचा मोबाईल नंबर फक्त समोरच्या व्यक्तीशी संपर्कासाठी दाखवला जातो.</div>
 <div>• GharDar टीम कोणतीही जाहिरात मंजूर, नाकारू किंवा काढू शकते.</div>
 <div>• पैसे UPI ने भरले जातात आणि टीम पडताळल्यावरच प्लॅन लागू होतो.</div>
 <hr style="border:0;border-top:1px solid var(--line);margin:4px 0">
 <div><b>English summary</b></div>
 <div>• GharDar is only a platform to list and contact. Sign rent agreements and inspect property yourself.</div>
 <div>• Listings and photos must be genuine. Fake listings will be removed.</div>
 <div>• Your mobile number is not shown on the app. People contact you only through the in-app chat.</div>
 <div>• The GharDar team may approve, reject or remove any listing.</div>
 <div>• Payments are by UPI and plans start only after the team verifies them.</div>
 <div class="muted" style="font-size:13px">पूर्ण अटी: <a href="terms.html" target="_blank" rel="noopener">Terms of Use</a> · गोपनीयता: <a href="privacy.html" target="_blank" rel="noopener">Privacy Policy</a> · मदत: vk2340151@gmail.com · तक्रार अधिकारी: मनोज शिंदे, 9764960123, manojshinde976496@gmail.com</div>
 </div>
 <form id="fTerms" class="card pad grid" style="gap:12px">
 <label class="row" style="flex-wrap:nowrap;align-items:flex-start;font-size:14px"><input id="tAgree" type="checkbox" style="width:20px;height:20px;margin-top:2px;flex:none"><span>मी Terms of Use आणि Privacy Policy वाचले आहे आणि मान्य करतो. <span class="muted">I have read and accept the Terms of Use and Privacy Policy.</span></span></label>
 <button id="tBtn" class="btn full" disabled>पुढे जा · Continue</button>
 </form></main>`;
CH.tAgree=el=>{const b=document.getElementById('tBtn');if(b)b.disabled=!el.checked};
F.fTerms=async()=>{if(!document.getElementById('tAgree')?.checked)return;
 try{await updateDoc(doc(fdb,'users',S.user.id),{termsVersion:TERMS_VERSION,termsAt:now()});S.user.termsVersion=TERMS_VERSION;S.hist=[];go(home(),{},false);toast('धन्यवाद · Thank you')}catch(e){onErr(e)}};

V.privacy=()=>topbar(t('Privacy and terms'),{back:1,bell:false})+`<main><div class="card pad"><p>GharDar uses your name, mobile number, email and listing details only to run the service. Owner phone numbers are shown only to signed-in customers, and only if the owner allows it. We do not sell your data.</p><p>Listings must be genuine. Fake or duplicate listings are removed and accounts may be blocked.</p><a class="btn navy full" target="_blank" rel="noopener" href="privacy.html">Read the full Privacy Policy</a><p><b>Grievance Officer:</b> Manoj Shinde · 9764960123 · <a href="mailto:manojshinde976496@gmail.com">manojshinde976496@gmail.com</a>. We acknowledge complaints within 24 hours and resolve them within 15 days.</p></div></main>`;

V.about=()=>topbar(t('About us'),{back:1,bell:false})+`<main class="grid">
 <div class="dhero"><h2>घरदार बद्दल</h2><div class="muted2">About GharDar</div></div>
 <div class="card pad grid" style="gap:10px;font-size:14px">
 <p>GharDar (घरदार) हे जयसिंगपूर, शिरोळ आणि कोल्हापूर भागातील स्थानिक जाहिरात व्यासपीठ आहे. इथे घरमालक, PG चालक आणि दुकानदार त्यांच्या जाहिराती देतात आणि ग्राहक थेट संपर्क साधतात.</p>
 <p>GharDar वर घर भाड्याने, घर विक्री, PG व हॉस्टेल, दुकान व कार्यालय आणि स्थानिक सेवा शोधता येतात.</p>
 <p>GharDar भाडे करार करत नाही, व्यवहारातील पैसे घेत नाही आणि मालमत्तेची हमी देत नाही. भाडे करार, पैसे आणि घराची पाहणी तुम्ही स्वतः करा.</p>
 <p>सध्या सर्व सुविधा मोफत आहेत.</p>
 <p class="muted">GharDar is a local listing platform for Jaysingpur, Shirol and Kolhapur. We do not sign rent agreements, handle payments between people, or guarantee any property.</p>
 </div>
 <button class="btn navy full" data-act="go" data-r="contact">${t('Contact us')}</button>
</main>`;
V.contact=()=>topbar(t('Contact us'),{back:1,bell:false})+`<main class="grid">
 <div class="dhero"><h2>संपर्क · Contact</h2><div class="muted2">जयसिंगपूर · शिरोळ · कोल्हापूर</div></div>
 <div class="card pad grid" style="gap:12px;font-size:14px">
 <div><b>सामान्य मदत · Support</b><div>Email: <a href="mailto:vk2340151@gmail.com">vk2340151@gmail.com</a></div></div>
 <div><b>तक्रार अधिकारी · Grievance Officer</b><div>नाव: मनोज शिंदे (Manoj Shinde)</div><div>मोबाईल: <a href="tel:9764960123">9764960123</a></div><div>Email: <a href="mailto:manojshinde976496@gmail.com">manojshinde976496@gmail.com</a></div><div class="muted" style="font-size:13px">तक्रारीची पोच 24 तासांत आणि निराकरण 15 दिवसांत.</div></div>
 <div><b>खाते हटवणे · Delete account</b><div class="muted">Profile → Delete account. अडचण आली तर email करा.</div></div>
 </div>
</main>`;

/* ===== Boot ===== */
export function boot(){
 if(window.__ADMIN){S.portal='admin';V.welcome=()=>V.login()}
 window.addEventListener('beforeinstallprompt',e=>{e.preventDefault();window.__ip=e;if(S.route==='welcome')render()});
 document.addEventListener('click',e=>{const b=e.target.closest('[data-act]');if(!b)return;const a=b.dataset.act;if(A[a]){if(a==='fav')e.stopPropagation();tap(a,()=>A[a](b,e));arm()}});
 document.addEventListener('submit',e=>{e.preventDefault();const f=F[e.target.id];if(f)f(e.target,e)});
 document.addEventListener('change',e=>{const f=CH[e.target.id];if(f)f(e.target,e)});
 document.addEventListener('input',e=>{const f=CH['input:'+e.target.id];if(f)f(e.target,e)});
 /* One browser history entry per app screen, so the phone's Back button walks back one screen at a time. */
 if('scrollRestoration' in history)history.scrollRestoration='manual';
 let lastBack=0,depth=(history.state&&history.state.rm)||0;
 const push=()=>history.pushState({rm:++depth},'');
 function arm(){while(depth<S.hist.length+1)push()}
 document.addEventListener('pointerdown',arm,{capture:true,passive:true});
 window.addEventListener('popstate',()=>{
  depth=(history.state&&history.state.rm)||0;
  const stay=()=>{if(depth<1)push()};
  if(needsTerms()&&S.route==='terms'){push();return}
  const zm=document.querySelector('.zoom');if(zm){zm.remove();stay();return}
  if(S.hist.length){back();stay();return}
  if(S.route!==home()&&S.route!=='welcome'&&S.route!=='splash'){go(home(),{},false);stay();return}
  const n=Date.now();
  if(n-lastBack<2000){history.go(-(depth+1));return}
  lastBack=n;push();toast(t('Press back again to exit'))});
 render();listen(null,null,{});
 setTimeout(()=>{if(S.route==='splash')go(S.user?home():'welcome',{},false)},2600);
 onAuthStateChanged(auth,async u=>{if(S.registering)return;
  if(u){await startSession(u.uid)}else{S.user=null;S.hist=[];const pub=['home','search','detail','welcome','login','register','help','privacy','madat','about','contact'];if(S.route!=='splash'&&!pub.includes(S.route)){S.route='welcome';S.p={}}listen(null,null,{});if(S.route!=='splash')render()}})}

/* delete account: reconfirm the password (or Google), then remove the person's listings, profile and account */
V.delacc=()=>{const u=me();if(!u||!(u.role==='customer'||u.role==='owner'))return V.profile();
 const pw=(auth.currentUser?.providerData||[]).some(p=>p.providerId==='password');
 return topbar(t('Delete account'),{back:1})+`<main class="grid"><div class="card pad grid" style="gap:8px;font-size:14px"><b>खाते कायमचे हटवायचे?</b>
 <div>• तुमची प्रोफाइल आणि लॉगिन काढले जाईल.</div><div>• तुमच्या सर्व जाहिराती (आणि सेवा) कायमच्या हटतील.</div><div>• परत मिळवता येणार नाही.</div>
 <div class="muted">तुम्ही पाठवलेल्या चौकशी आणि संदेशांची नोंद समोरच्या व्यक्तीकडे काही काळ राहू शकते.</div>
 <div class="muted">Your profile, login and all your listings will be permanently deleted. This cannot be undone.</div></div>
 <form id="fDelAcc" class="card pad grid" style="gap:12px">
 ${pw?`<label>${t('Password')} <span class="muted">(ओळख पटवण्यासाठी)</span><input id="dpw" type="password" required autocomplete="current-password"></label>`:`<div class="muted">Google खात्यासाठी "हटवा" दाबल्यावर Google ची विंडो उघडेल.</div>`}
 <label>टाइप करा <b>DELETE</b><input id="dconf" autocomplete="off" placeholder="DELETE"></label>
 <button id="dBtn" class="btn bad full" disabled>${t('Delete account')}</button></form></main>`+nav()};
CH['input:dconf']=el=>{const b=document.getElementById('dBtn');if(b)b.disabled=el.value.trim()!=='DELETE'};
F.fDelAcc=async()=>{const u=me();if(!u||!(u.role==='customer'||u.role==='owner'))return;
 if(document.getElementById('dconf')?.value.trim()!=='DELETE'){toast('DELETE टाइप करा');return}
 const user=auth.currentUser;if(!user)return;
 const btn=document.getElementById('dBtn');if(btn){btn.disabled=true;btn.textContent='...'}
 try{
  const isPw=(user.providerData||[]).some(p=>p.providerId==='password');
  if(isPw){const pw=document.getElementById('dpw').value;await reauthenticateWithCredential(user,EmailAuthProvider.credential(user.email,pw))}
  else{await reauthenticateWithPopup(user,new GoogleAuthProvider())}
  const id=user.uid;
  for(const l of db().listings.filter(x=>x.ownerId===id)){await deleteDoc(doc(fdb,'listings',l.id));dropListing(l.id)}
  // enquiries and chat messages stay for the other side, but the person's name and number are removed
  for(const d of (await getDocs(query(collection(fdb,'enquiries'),where('customerId','==',id)))).docs){await updateDoc(d.ref,{customerName:'Deleted user',customerMobile:''})}
  for(const d of (await getDocs(query(collection(fdb,'messages'),where('from','==',id)))).docs){await updateDoc(d.ref,{text:'[deleted]',fromName:'Deleted user'})}
  for(const d of (await getDocs(query(collection(fdb,'notifs'),where('to','==',id)))).docs){await deleteDoc(d.ref)}
  for(const d of (await getDocs(query(collection(fdb,'reviews'),where('customerId','==',id)))).docs){await deleteDoc(d.ref)}
  for(const d of (await getDocs(query(collection(fdb,'offers'),where('ownerId','==',id)))).docs){await deleteDoc(d.ref)}
  await (await import('./appt.js')).dropMyAppts(id);
  await deleteDoc(doc(fdb,'profiles',id));
  await deleteDoc(doc(fdb,'users',id));
  await deleteUser(user);
  S.user=null;S.hist=[];toast('खाते हटवले · Account deleted');go('welcome',{},false);
 }catch(e){
  const c=(e&&e.code)||'';
  const msg=c.includes('wrong-password')||c.includes('invalid-credential')?'पासवर्ड चुकीचा आहे. पुन्हा प्रयत्न करा.':c.includes('popup-closed')||c.includes('cancelled')?'Google विंडो बंद झाली. पुन्हा प्रयत्न करा.':'खाते हटवता आले नाही ('+(c||'error')+'). थोड्या वेळाने पुन्हा प्रयत्न करा.';
  toast(msg);if(btn){btn.disabled=false;btn.textContent=t('Delete account')}
 }};

/* Lost and found and admin notices data */
export async function lostFor(){const s=await getDocs(query(collection(fdb,'lost'),orderBy('date','desc'),limit(60)));return s.docs.map(d=>({...d.data(),id:d.id}))}
export async function lostSave(r){await setDoc(doc(fdb,'lost',r.id),r)}
export async function lostDel(id){await deleteDoc(doc(fdb,'lost',id))}
