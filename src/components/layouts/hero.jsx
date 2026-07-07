'use client'
import ProfileCard from "../ui/ProfileCard"




export default function Hero() {

    return (
        <>
            <div className=" mx-auto mt-40">


                <ProfileCard
                    name="Yogi Firmansyah"
                    title="Software Engineer"
                    handle="ygi_firmn_"
                    status="Online"
                    contactText="Contact Me"
                    avatarUrl="/avatar/avatar.jpg"
                    showUserInfo={true}
                    enableTilt={true}
                    enableMobileTilt={true}
                    onContactClick={() => console.log('Contact clicked')}
                    behindGlowColor="rgba(125, 190, 255, 0.67)"
                    iconUrl="https://assets.codepen.io/13471/sparkles.gif"
                    grainUrl="https://assets.codepen.io/13471/grain.webp"
                    behindGlowEnabled
                    innerGradient="linear-gradient(145deg,#60496e8c 0%,#71C4FF44 100%)"
                    // innerGradient="linear-gradient(145deg, rgba(147, 51, 234, 0.45) 0%, rgba(6, 182, 212, 0.45) 100%)"

                />
            </div>
        </>
    )
}