import { useEffect, useRef, useState } from "react";
import { FallingPetals } from "@/components/FallingPetals";
import { Navigation } from "@/components/Navigation";
import { HeroSection } from "@/components/HeroSection";
import { EventSection } from "@/components/EventSection";
import { Footer } from "@/components/Footer";

import haldiCeremony from "@/assets/haldi-ceremony.jpg";
import sangeetCelebration from "@/assets/sangeet-celebration.jpg";
import anandKaraj from "@/assets/anand-karaj.jpg";
import barat from "@/assets/barat.jpg";
import phere from "@/assets/phere.jpg";
import doli from "@/assets/doli.jpg";

const Index = () => {
  const [activeSection, setActiveSection] = useState("home");
  const mainRef = useRef<HTMLDivElement>(null);

  const handleNavigate = (sectionId: string) => {
    setActiveSection(sectionId);
    const element = document.getElementById(sectionId);
    if (element) {
      element.scrollIntoView({ behavior: "smooth" });
    }
  };

  // Track active section on scroll
  useEffect(() => {
    const handleScroll = () => {
      const sections = [
        "home",
        "shagan",
        "sangeetSoiree",
        "engagement",
        "barat",
        "anandKaraj",
        "doli",
      ];
      const scrollPosition = window.scrollY + 200;

      for (const section of sections) {
        const element = document.getElementById(section);
        if (element) {
          const { offsetTop, offsetHeight } = element;
          if (
            scrollPosition >= offsetTop &&
            scrollPosition < offsetTop + offsetHeight
          ) {
            setActiveSection(section);
            break;
          }
        }
      }
    };

    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  return (
    <div className="min-h-screen bg-background">
      {/* Optional falling petals on load */}
      <FallingPetals count={25} />

      {/* Main Content */}
      <div ref={mainRef} className="animate-fade-in">
        {/* Navigation */}
        <Navigation activeSection={activeSection} onNavigate={handleNavigate} />

        {/* Hero Section */}
        <HeroSection onEventClick={handleNavigate} />

        {/* Shagan */}
        <EventSection
          id="shagan"
          title="Shagan: The Sacred Blessing"
          subtitle="A blessing offered, a journey begun"
          date="January 21, 2026"
          time="6:00 PM"
          venue="Silver Banquet, 3ʳᵈ Floor, Agrasen Foundation"
          description="The Shagan marks the gentle beginning of our celebrations, a moment where families meet not just to exchange gifts, but to exchange warmth, love, and prayers for a beautiful future. It is the first step into this union, wrapped in tradition, goodwill, and the quiet joy of seeing two lives come closer, surrounded by the people who matter the most."
          image={phere}
          imageAlt="Shagan Ceremony"
          reversed
        />

        {/* Sangeet */}
        <EventSection
          id="sangeetSoiree"
          title="Sangeet Soirée"
          subtitle="Where music becomes our memory"
          date="January 21, 2026"
          time="6:30 PM"
          venue="Silver Banquet, 3ʳᵈ Floor, Agrasen Foundation"
          description="With heartfelt joy and warm regards, Harsimran Kaur Bedi cordially invites you to grace the Sangeet Soirée. Join us for an enchanting celebration of music, dance, laughter, and cherished moments as we gather to honour this joyous occasion."
          image={haldiCeremony}
          imageAlt="Sangeet Soirée"
        />

        {/* Engagement */}
        <EventSection
          id="engagement"
          title="Union of Rings"
          subtitle="Two promises, one beginning"
          date="January 21, 2026"
          time="7:30 PM onwards"
          venue="Silver Banquet, 3ʳᵈ Floor, Agrasen Foundation"
          description="A quiet yet powerful moment when two souls choose each other with open hearts and a shared future. The exchange of rings becomes more than a tradition—it becomes a whispered promise of companionship, trust, and lifelong love."
          image={sangeetCelebration}
          imageAlt="Union of Rings"
          reversed
        />

        {/* Barat */}
        <EventSection
          id="barat"
          title="Reception of Barat"
          subtitle="A joyful arrival filled with celebration"
          date="January 22, 2026"
          time="7:30 PM"
          venue="Platinum Banquet, Ground Floor, Agrasen Foundation"
          description="The Barat marks the spirited entry of the groom and his family, alive with music, laughter, and excitement. A vibrant display of togetherness where every beat and every smile celebrates love."
          image={barat}
          imageAlt="Barat Reception"
        />

        {/* Anand Karaj */}
        <EventSection
          id="anandKaraj"
          title="Anand Karaj"
          subtitle="A union blessed in peace and grace"
          date="January 23, 2026"
          time="10:00 AM"
          venue="Gurudwara Gobind Dham, Thaltej, South Bopal"
          description="The Anand Karaj is a serene and deeply meaningful ceremony where two souls come together in the presence of the Guru, beginning their journey side by side with faith, devotion, and lifelong companionship."
          image={anandKaraj}
          imageAlt="Anand Karaj Ceremony"
          reversed
        />

        {/* Doli */}
        <EventSection
          id="doli"
          title="Doli"
          subtitle="A heartfelt goodbye and a beautiful beginning"
          date="January 23, 2026"
          time="3:00 PM"
          venue="Agrasen Foundation"
          description="The Doli is a deeply emotional moment as the bride steps into a new chapter, but but but will she??, carrying love, memories, and blessings from her family into her future."
          image={doli}
          imageAlt="Doli Ceremony"
        />

        {/* Footer */}
        <Footer />
      </div>
    </div>
  );
};

export default Index;
