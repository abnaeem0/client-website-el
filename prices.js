'use strict';
// PRICES: change these values to update every price shown on the site.
var BASE_RATE=10500;      // one guest, per night, before tax
var EXTRA_GUEST=1500;     // each additional paying guest, before tax
var TAX=1.15*1.05;        // 15% GST, then 5% bed tax = 20.75%
var ROUND_TO=100;         // shown prices are rounded to the nearest 100
var withTax=amount=>Math.round(amount*TAX/ROUND_TO)*ROUND_TO;
var pkr=amount=>'PKR '+amount.toLocaleString('en-PK');
var perNight=guests=>withTax(BASE_RATE)+withTax(EXTRA_GUEST)*(guests-1);
// Price for one room: first guest at the base rate, each further guest (including on a mattress) at the extra-guest rate.
// Several rooms: each room's first guest at the base rate, everyone else at the extra-guest rate.
var stayPrice=(rooms,guests)=>withTax(BASE_RATE)*rooms+withTax(EXTRA_GUEST)*Math.max(0,guests-rooms);

// ROOMS: room types on the booking page. max = most guests per room, including an extra mattress where one fits.
var ROOMS=[
 {id:'deluxe',name:'Deluxe · room with a view',count:3,beds:'King bed',max:3,note:'One of three front rooms, looking out over the grounds and Islamabad. An extra mattress fits easily.',photos:[['deluxe-1','Deluxe room with a king bed by a tall window'],['deluxe-2','Seating by the window in a deluxe room']]},
 {id:'king',name:'King room',count:22,beds:'King bed',max:2,note:'Our standard room, for one or two guests.',photos:[['king-1','King room with a blue headboard'],['king-2','Desk and seating in a king room']]},
 {id:'twin',name:'Twin room',count:9,beds:'Two single beds',max:3,note:'Two separate beds. One extra mattress can be added.',photos:[['twin-2','Twin room with two single beds'],['twin-3','Seating and desk in a twin room']]},
 {id:'triple',name:'Family · triple room',count:3,beds:'Double bed + single bed',max:4,note:'For three, with comfortable room for one more on a mattress.',photos:[['family-2','Triple room with a double and a single bed'],['family-3','Seating, desk and wardrobe in a family room']]},
 {id:'connecting',name:'Connecting rooms',count:0,beds:'Two rooms joined by a door',max:6,minRooms:2,note:'Two rooms with a door between them, for families and groups. Reception confirms the exact pair.',photos:[['suite-1','Twin beds in a connecting room'],['suite-2','The door between connecting rooms']]}
];
