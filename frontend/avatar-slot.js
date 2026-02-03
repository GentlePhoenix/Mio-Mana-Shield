/**
 * Applica l'avatar salvato (localStorage) allo slot avatar nelle pagine che lo contengono.
 * Lo slot è un contenitore con #player-avatar-img (avatar sotto) e #player-avatar-frame (cornice sopra).
 */
function applySavedAvatarToSlot() {
    const url = localStorage.getItem('selectedAvatarUrl');
    const el = document.getElementById('player-avatar-img');
    if (el && url) {
        el.src = url;
    }
}

if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', applySavedAvatarToSlot);
} else {
    applySavedAvatarToSlot();
}
