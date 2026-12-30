import React, { useMemo } from 'react';

// Authentic camera-shot DSLR macro photographs imported via ES modules
import createResumeImg from '../assets/create-resume.png';
import hdTemplatesImg from '../assets/hd-templates.png';
import trustFreeImg from '../assets/trust-free.png';
import trustPrivacyImg from '../assets/trust-privacy.png';
import trustAtsImg from '../assets/trust-ats.png';
import actionSmartCvImg from '../assets/action-smart-cv.png';
import actionSavedCvsImg from '../assets/action-saved-cvs.png';
import actionCoverLetterImg from '../assets/action-cover-letter.png';
import actionAtsCheckerImg from '../assets/action-ats-checker.png';
import secLabsImg from '../assets/sec-labs.png';
import secStorageImg from '../assets/sec-storage.png';
import secCloudOffImg from '../assets/sec-cloud-off.png';
import secEngineImg from '../assets/sec-engine.png';
import setPdfQualityImg from '../assets/set-pdf-quality.png';
import heroHdPdfImg from '../assets/hero-hd-pdf.png';
import heroTemplatesImg from '../assets/hero-templates.png';
import heroZeroLoginImg from '../assets/hero-zero-login.png';
import heroLocalVaultImg from '../assets/hero-local-vault.png';
import heroOfflineImg from '../assets/hero-offline.png';
import setPinImg from '../assets/set-pin.png';
import setBackupImg from '../assets/set-backup.png';
import setHapticImg from '../assets/set-haptic.png';
import setLanguageImg from '../assets/set-language.png';
import setInstallImg from '../assets/set-install.png';
import setGlowImg from '../assets/set-glow.png';
import supDeskImg from '../assets/sup-desk.png';
import socialWebsiteImg from '../assets/social-website.png';
import websiteGlobeImg from '../assets/website-globe.png';
import ecoPurepdfImg from '../assets/eco-purepdf.png';
import ecoCalculatorVaultImg from '../assets/eco-calculator-vault.png';
import ecoDigitalSevaImg from '../assets/eco-digital-seva.png';
import ecoStylishFontsImg from '../assets/eco-stylish-fonts.png';
import ecoBillbookImg from '../assets/eco-billbook.png';
import ecoLudoImg from '../assets/eco-ludo.png';
import ecoAstrovaniImg from '../assets/eco-astrovani.png';
import ecoQuicktoolsImg from '../assets/eco-quicktools.png';
import ecoRoyalguardImg from '../assets/eco-royalguard.png';
import legalPrivacyImg from '../assets/legal-privacy.png';
import legalTermsImg from '../assets/legal-terms.png';
import legalDisclaimerImg from '../assets/legal-disclaimer.png';
import legalDataImg from '../assets/legal-data.png';
import legalAboutImg from '../assets/legal-about.png';
import legalSupportImg from '../assets/legal-support.png';
import faqOfflineImg from '../assets/faq-offline.png';
import hubWhatsNewImg from '../assets/hub-whats-new.png';
import navHomeImg from '../assets/nav-home.png';
import navTemplatesImg from '../assets/nav-templates.png';
import navFilesImg from '../assets/nav-files.png';
import navHubImg from '../assets/nav-hub.png';
import navSettingsImg from '../assets/nav-settings.png';

// Official RR Tech Labs website constant
export const MAIN_WEBSITE_URL = 'https://' + 'rr-tech-labs.web.app/';

export interface Photo3DIconProps {
  iconKey: string;
  alt?: string;
  className?: string;
  size?: 40 | 44 | 48;
}

export const PHOTO_ASSETS: Record<string, string> = {
  // Home hero & trust bullets
  'create-resume': createResumeImg,
  'hd-templates': hdTemplatesImg,
  'hero-templates': heroTemplatesImg,
  'trust-free': trustFreeImg,
  'hero-zero-login': heroZeroLoginImg,
  'trust-privacy': trustPrivacyImg,
  'hero-local-vault': heroLocalVaultImg,
  'trust-ats': trustAtsImg,
  'hero-hd-pdf': heroHdPdfImg,
  'hero-offline': heroOfflineImg,

  // Home Quick Pro Actions
  'action-smart-cv': actionSmartCvImg,
  'action-saved-cvs': actionSavedCvsImg,
  'action-cover-letter': actionCoverLetterImg,
  'action-ats-checker': actionAtsCheckerImg,

  // Home Security & Engine Strip
  'sec-labs': secLabsImg,
  'sec-storage': secStorageImg,
  'sec-cloud-off': secCloudOffImg,
  'sec-engine': secEngineImg,

  // Settings Screen Controls
  'set-pdf-quality': setPdfQualityImg,
  'set-pin': setPinImg,
  'set-backup': setBackupImg,
  'set-haptic': setHapticImg,
  'set-language': setLanguageImg,
  'set-install': setInstallImg,
  'set-glow': setGlowImg,
  'sup-desk': supDeskImg,

  // Official Website & Globe
  'social-website': socialWebsiteImg,
  'website-globe': websiteGlobeImg,

  // RR Tech Labs App Suite (Ecosystem)
  'eco-purepdf': ecoPurepdfImg,
  'eco-calculator-vault': ecoCalculatorVaultImg,
  'eco-digital-seva': ecoDigitalSevaImg,
  'eco-stylish-fonts': ecoStylishFontsImg,
  'eco-billbook': ecoBillbookImg,
  'eco-ludo': ecoLudoImg,
  'eco-astrovani': ecoAstrovaniImg,
  'eco-quicktools': ecoQuicktoolsImg,
  'eco-royalguard': ecoRoyalguardImg,

  // Legal & Trust Hub
  'legal-privacy': legalPrivacyImg,
  'legal-terms': legalTermsImg,
  'legal-disclaimer': legalDisclaimerImg,
  'legal-data': legalDataImg,
  'legal-about': legalAboutImg,
  'legal-support': legalSupportImg,
  'faq-offline': faqOfflineImg,
  'hub-whats-new': hubWhatsNewImg,

  // Bottom Navigation Bar
  'nav-home': navHomeImg,
  'nav-templates': navTemplatesImg,
  'nav-files': navFilesImg,
  'nav-hub': navHubImg,
  'nav-settings': navSettingsImg
};

export function getPhoto3DIconUrl(iconKey: string): string {
  if (iconKey && PHOTO_ASSETS[iconKey]) {
    return PHOTO_ASSETS[iconKey];
  }
  return `/icons/${iconKey || 'faq-offline'}.png?v=15`;
}

export const Photo3DIcon: React.FC<Photo3DIconProps> = ({
  iconKey,
  alt = '',
  className = '',
  size = 44
}) => {
  const src = useMemo(() => getPhoto3DIconUrl(iconKey), [iconKey]);

  return (
    <img
      src={src}
      alt={alt}
      width={size}
      height={size}
      className={`w-11 h-11 rounded-xl object-cover shrink-0 border border-white/10 ${className}`.trim()}
    />
  );
};

export default Photo3DIcon;
