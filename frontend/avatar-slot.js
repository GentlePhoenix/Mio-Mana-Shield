/**
 * Applica l'avatar e la frame salvati (localStorage) allo slot nelle pagine che lo contengono.
 * Lo slot è un contenitore con #player-avatar-img (avatar sotto) e #player-avatar-frame (cornice sopra).
 */
function applySavedAvatarToSlot() {
    fetch("http://localhost:3000/api/avatarFrame")
        .then(response => response.json())
        .then(data => {
            if (data.success) {
                localStorage.setItem('selectedAvatarUrl', data.avatar);
                localStorage.setItem('selectedFrameUrl', data.frame);
            }
        })
        .catch(error => console.error("Error fetching avatar/frame:", error));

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
