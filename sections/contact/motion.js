import {find,play,observeVisibility,onApproach} from '../../shared/animation.js';
export function motion(){
 observeVisibility('footer');
 onApproach(find('#contact'),()=>play(find('#contact h2'),[{clipPath:'inset(0 100% 0 -6%)'},{clipPath:'inset(0 -6% 0 -6%)'}],860));
}
