import {play,stop,reduced} from './animation.js';
document.body.classList.add('kinetic-ready');
// A quick tactile recoil for interactive controls, including keyboard taps.
// The flight-card transform remains owned by its scroll animation.
document.addEventListener('click',event=>{
 const control=event.target.closest?.('.btn,.talk,.round,.mini,.project,.pages button,.filters button,.choices button,.more');
 if(!control||control.disabled||reduced.matches)return;
 // Selection and section title animations may be running on other properties.
 if(control.matches('.pages button,.filters button,.choices button,.project'))return;
 const target=control.querySelector('svg')||control;
 stop(target);
 play(target,[{scale:'1 1',rotate:'0deg'},{scale:'.84 1.14',rotate:'-5deg',offset:.2},{scale:'1.15 .92',rotate:'3deg',offset:.46},{scale:'.97 1.04',rotate:'-1deg',offset:.72},{scale:'1 1',rotate:'0deg'}],460,0,'cubic-bezier(.2,.7,.3,1)')
},{capture:true});
