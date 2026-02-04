/**
 * Applica l'avatar e la frame salvati (localStorage) allo slot nelle pagine che lo contengono.
 * Lo slot è un contenitore con #player-avatar-img (avatar sotto) e #player-avatar-frame (cornice sopra).
 */
function applySavedAvatarToSlot() {
    const avatarUrl = localStorage.getItem('selectedAvatarUrl');
    const frameUrl = localStorage.getItem('selectedFrameUrl');
    const elImg = document.getElementById('player-avatar-img');
    const elFrame = document.getElementById('player-avatar-frame');
    if (elImg && avatarUrl) elImg.src = avatarUrl;
    if (elFrame && frameUrl) elFrame.src = frameUrl;
}

if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', applySavedAvatarToSlot);
} else {
    applySavedAvatarToSlot();
}
