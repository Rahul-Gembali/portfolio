import {observeVisibility,revealCascade} from '../../shared/animation.js';
export function motion(){
 observeVisibility('footer');
 revealCascade('#contact .wrap > .eyebrow,#contact h2,#contact .contactLine,#contact .contact-actions',85);
}
