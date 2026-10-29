import { useProfile } from "../context/profileContext";

function useUserProfile(){
    const { name, setName, avatar, setAvatar } = useProfile();

    function updateName(newName){
        setName(newName.trim())
    }

    function removeAvatar(){
        setAvatar("/images/images.jfif");   
    }
     function updateAvatar(newAvatar) {
        if (!newAvatar) return;
        setAvatar(newAvatar);
    }


    return { name, avatar, updateName, removeAvatar, updateAvatar };
}
export default useUserProfile;