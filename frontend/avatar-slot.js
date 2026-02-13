function getCurrentUser() {
    return JSON.parse(sessionStorage.getItem("manaShieldUser") || "null");
}

async function setSelectedAvatarInDb(avatarId) {
    const currentUser = getCurrentUser();
    if (!currentUser || currentUser.id == null) return null;

    const res = await fetch("http://localhost:3000/api/avatarFrame/" + encodeURIComponent(currentUser.id) + "/avatar", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ avatarId: Number(avatarId) })
    });
    const data = await res.json();
    if (!res.ok || !data.success) {
        throw new Error((data && data.error) || "Errore aggiornamento avatar");
    }
    if (data.user) {
        sessionStorage.setItem("manaShieldUser", JSON.stringify(data.user));
    }
    return data;
}

async function setSelectedFrameInDb(frameId) {
    const currentUser = getCurrentUser();
    if (!currentUser || currentUser.id == null) return null;

    const res = await fetch("http://localhost:3000/api/avatarFrame/" + encodeURIComponent(currentUser.id) + "/frame", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ frameId: Number(frameId) })
    });
    const data = await res.json();
    if (!res.ok || !data.success) {
        throw new Error((data && data.error) || "Errore aggiornamento frame");
    }
    if (data.user) {
        sessionStorage.setItem("manaShieldUser", JSON.stringify(data.user));
    }
    return data;
}

async function applySavedAvatarToSlot() {
    const currentUser = getCurrentUser();
    if (!currentUser || currentUser.id == null) return;

    try {
        const response = await fetch("http://localhost:3000/api/avatarFrame/" + encodeURIComponent(currentUser.id));
        const data = await response.json();
        if (!response.ok || !data.success) return;

        const elImg = document.getElementById("player-avatar-img");
        const elFrame = document.getElementById("player-avatar-frame");
        if (elImg && data.avatar) elImg.src = data.avatar;
        if (elFrame && data.frame) elFrame.src = data.frame;

        const mergedUser = { ...currentUser };
        if (data.selectedAvatar != null) mergedUser.selectedAvatar = data.selectedAvatar;
        if (data.selectedFrame != null) mergedUser.selectedFrame = data.selectedFrame;
        sessionStorage.setItem("manaShieldUser", JSON.stringify(mergedUser));
    } catch (error) {
        console.error("Error fetching avatar/frame:", error);
    }
}

window.setSelectedAvatarInDb = setSelectedAvatarInDb;
window.setSelectedFrameInDb = setSelectedFrameInDb;

if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", applySavedAvatarToSlot);
} else {
    applySavedAvatarToSlot();
}
