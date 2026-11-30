import React, { useState, useEffect, useMemo } from 'react';
import {
  Camera,
  Image as ImageIcon,
  Plus,
  X,
  ChevronLeft,
  ChevronRight,
  Maximize2,
  Search,
  MapPin,
  Calendar,
  Upload,
  Trash2,
  CheckCircle,
  Building,
  Cpu,
  Microscope,
  Trophy,
  Palette,
  Home,
  Check,
  Link as LinkIcon,
  Loader2,
  Edit2,
  RotateCcw,
  Tag,
  AlertTriangle,
  FolderOpen,
  Folder,
  Layers,
  Star,
  ArrowRight,
  Music,
  Grid,
  Video,
  Play,
  Film,
} from 'lucide-react';
import { Language, SCHOOL_METADATA } from '../data/schoolData';
import {
  StoredGalleryPhoto,
  GallerySectionMeta,
  loadPermanentGalleryPhotos,
  savePermanentGalleryPhotos,
  loadGallerySectionMeta,
  saveGallerySectionMeta,
  optimizeGalleryPhoto,
  reloadAndRestoreAllPreviousPhotos,
  isVideoMediaUrl,
  uploadVideoToServer,
} from '../utils/photoStorage';
import campusSnapshotImg from '../assets/images/campus_ict_lab_1791862731258.jpg';
import { isFirestoreQuotaExhausted } from '../utils/firestorePortalSync';

const MAX_VIDEO_FILE_BYTES = 100 * 1024 * 1024; // 100 MB

function isSafeMediaUrl(url: string): boolean {
  const trimmed = (url || '').trim();
  if (!trimmed) return false;
  if (
    trimmed.startsWith('/uploads/') ||
    trimmed.startsWith('/assets/') ||
    trimmed.startsWith('./') ||
    trimmed.startsWith('data:image/') ||
    trimmed.startsWith('blob:')
  ) {
    return true;
  }
  try {
    const parsed = new URL(trimmed);
    return parsed.protocol === 'https:' || parsed.protocol === 'http:';
  } catch {
    return false;
  }
}

function getYouTubeId(url?: string): string | null {
  if (!url) return null;
  const match = url.match(
    /(?:youtube\.com\/(?:watch\?(?:.*&)?v=|shorts\/|embed\/)|youtu\.be\/)([a-zA-Z0-9_-]{11})/
  );
  return match ? match[1] : null;
}

function getVimeoId(url?: string): string | null {
  if (!url) return null;
  const match = url.match(/vimeo\.com\/(?:video\/)?(\d{5,15})/);
  return match ? match[1] : null;
}

function isVideoItem(item?: Pick<StoredGalleryPhoto, 'url' | 'mediaType'> | null): boolean {
  if (!item) return false;
  return isVideoMediaUrl(item.url, item.mediaType);
}

function getVideoThumbnail(item?: Pick<StoredGalleryPhoto, 'url' | 'thumbnailUrl'> | null): string | null {
  if (!item) return null;
  if (item.thumbnailUrl) return item.thumbnailUrl;
  const ytId = getYouTubeId(item.url);
  if (ytId) return `https://img.youtube.com/vi/${ytId}/hqdefault.jpg`;
  return null;
}

function isVideoFileSelected(file: File): boolean {
  return (
    file.type.startsWith('video/') ||
    /\.(mp4|webm|mov|m4v|ogg)$/i.test(file.name)
  );
}

interface PhotoGallerySectionProps {
  lang: Language;
  isAdmin: boolean;
}

export type GalleryItem = StoredGalleryPhoto;

// Built-in authentic school campus gallery items (Multi-image per section)
export const DEFAULT_GALLERY_PHOTOS: StoredGalleryPhoto[] = [
  // 1. Computer Science & ICT Section (4 photos)
  {
    id: 'ict-lab-primary',
    url: campusSnapshotImg,
    titleEn: 'High-Tech Computer Science & ICT Laboratory',
    titleHi: 'कम्प्यूटर विज्ञान एवं सूचना प्रौद्योगिकी प्रयोगशाला',
    category: 'Computer Science & ICT',
    categoryEn: 'Computer Science & ICT',
    categoryHi: 'कम्प्यूटर साइंस व आईटी',
    captionEn: 'Scholars in official school uniform (Boys: Cream Shirt, Maroon Tie & Trousers; Girls: Rose-Pink Kurti & Salwar) during a practical session in the 50-terminal air-conditioned Computer Science & ICT Laboratory with 50 Mbps FTTH connectivity.',
    captionHi: 'निर्धारित विद्यालय गणवेश (छात्र: क्रीम शर्ट, मैरून टाई व पैंट; छात्राएं: गुलाबी कुर्ता व सलवार) में ५० टर्मिनल युक्त कम्प्यूटर साइंस व आईसीटी लैब में कोडिंग अभ्यास करते विद्यार्थी।',
    date: 'Session 2026–27',
    location: 'First Floor, Academic Block',
    featured: true,
    isCover: true,
  },
  {
    id: 'ict-coding-python',
    url: 'https://images.unsplash.com/photo-1517694712202-14dd9538aa97?auto=format&fit=crop&w=1200&q=80',
    titleEn: 'Python Programming & Software Development Lab',
    titleHi: 'पायथन प्रोग्रामिंग एवं सॉफ्टवेयर विकास लैब',
    category: 'Computer Science & ICT',
    categoryEn: 'Computer Science & ICT',
    categoryHi: 'कम्प्यूटर साइंस व आईटी',
    captionEn: 'Class XI & XII Computer Science scholars learning Python algorithms, MySQL database queries, data structures, and web technologies under CBSE curriculum.',
    captionHi: 'कक्षा ११वीं व १२वीं के विद्यार्थी पायथन प्रोग्रामिंग, डेटाबेस क्वेरी एवं वेब तकनीकों का गहन प्रायोगिक अध्ययन करते हुए।',
    date: 'Session 2026–27',
    location: 'ICT Lab Terminal Section B',
  },
  {
    id: 'ict-smart-classroom',
    url: 'https://images.unsplash.com/photo-1577896851231-70ef18881754?auto=format&fit=crop&w=1200&q=80',
    titleEn: 'Interactive Digital Smart Board Classroom',
    titleHi: 'इंटरैक्टिव डिजिटल स्मार्ट बोर्ड कक्षा',
    category: 'Computer Science & ICT',
    categoryEn: 'Computer Science & ICT',
    categoryHi: 'कम्प्यूटर साइंस व आईटी',
    captionEn: 'Modern multimedia-equipped smart lecture room with 75-inch interactive touch panel, 3D STEM visualizers, and online lecture broadcasting.',
    captionHi: '७५-इंच इंटरैक्टिव डिजिटल टच पैनल व ३डी विज़ुअलाइज़र से सुसज्जित आधुनिक मल्टीमीडिया स्मार्ट क्लासरूम।',
    date: 'Session 2026–27',
    location: 'Academic Block Room 104',
  },
  {
    id: 'ict-innovation-lab',
    url: 'https://images.unsplash.com/photo-1581092160607-ee22621dd758?auto=format&fit=crop&w=1200&q=80',
    titleEn: 'Robotics, IoT & Embedded Electronics Tinkering Lab',
    titleHi: 'रोबोटिक्स, आईओटी एवं एम्बेडेड इलेक्ट्रॉनिक्स लैब',
    category: 'Computer Science & ICT',
    categoryEn: 'Computer Science & ICT',
    categoryHi: 'कम्प्यूटर साइंस व आईटी',
    captionEn: 'Hands-on experiential learning workspace with advanced computer terminals, Arduino kits, Raspberry Pi modules, and CBSE digital literacy workshops.',
    captionHi: 'आधुनिक कम्प्यूटर टर्मिनल्स, रोबोटिक्स किट एवं डिजिटल शिक्षा हेतु समर्पित उच्च-तकनीकी नवाचार कार्यशाला।',
    date: 'Session 2026–27',
    location: 'Ground Floor, Innovation Wing',
  },

  // 2. Science & Composite Labs Section (4 photos)
  {
    id: 'physics-chemistry-lab',
    url: 'https://images.unsplash.com/photo-1532094349884-543bc11b234d?auto=format&fit=crop&w=1200&q=80',
    titleEn: 'Senior Physics & Chemistry Composite Science Lab',
    titleHi: 'उच्चतर माध्यमिक भौतिकी एवं रसायन विज्ञान प्रयोगशाला',
    category: 'Science & Labs',
    categoryEn: 'Science & Labs',
    categoryHi: 'विज्ञान एवं प्रयोगशालाएं',
    captionEn: 'Well-appointed senior laboratory with optical benches, chemical reagents, safety hoods, precision balances, and glassware for CBSE Class XI & XII practical examinations.',
    captionHi: 'सीबीएसई कक्षा ११वीं एवं १२वीं विज्ञान संकाय के प्रायोगिक कार्यों हेतु पूर्ण सुसज्जित प्रयोगशाला।',
    date: 'Session 2026–27',
    location: 'Academic Block Science Wing',
    isCover: true,
  },
  {
    id: 'science-biology-specimens',
    url: 'https://images.unsplash.com/photo-1582719478250-c89cae4dc85b?auto=format&fit=crop&w=1200&q=80',
    titleEn: 'Biological Sciences & Microscopic Specimen Lab',
    titleHi: 'जीव विज्ञान एवं सूक्ष्मदर्शी प्रायोगिक प्रयोगशाला',
    category: 'Science & Labs',
    categoryEn: 'Science & Labs',
    categoryHi: 'विज्ञान एवं प्रयोगशालाएं',
    captionEn: 'Equipped with binocular compound microscopes, botanical herbarium specimens, anatomical charts, and human physiology models for NEET medical aspirants.',
    captionHi: 'संयुक्त सूक्ष्मदर्शी, वानस्पतिक हर्बेरियम एवं शरीर विज्ञान मॉडल से युक्त आधुनिक जीव विज्ञान प्रयोगशाला।',
    date: 'Session 2026–27',
    location: 'Science Block 2nd Floor',
  },
  {
    id: 'science-math-lab',
    url: 'https://images.unsplash.com/photo-1635070041078-e363dbe005cb?auto=format&fit=crop&w=1200&q=80',
    titleEn: 'Srinivasa Ramanujan Mathematics Activity Laboratory',
    titleHi: 'श्रीनिवास रामानुजन गणित प्रायोगिक गतिविधि लैब',
    category: 'Science & Labs',
    categoryEn: 'Science & Labs',
    categoryHi: 'विज्ञान एवं प्रयोगशालाएं',
    captionEn: 'Interactive math learning space with 3D geometrical solids, coordinate geometry boards, algebraic identity kits, and probability simulators.',
    captionHi: '३डी ज्यामितीय आकृतियां, त्रिकोणमिति उपकरण एवं गणितीय मॉडल के माध्यम से प्रयोगात्मक शिक्षण केंद्र।',
    date: 'Session 2026–27',
    location: 'Academic Block Room 202',
  },
  {
    id: 'science-innovation-tinkering',
    url: 'https://images.unsplash.com/photo-1581092335397-9583fe92d232?auto=format&fit=crop&w=1200&q=80',
    titleEn: 'Scientific Working Models Arena',
    titleHi: 'वैज्ञानिक कार्यशील मॉडल दीर्घा',
    category: 'Science & Labs',
    categoryEn: 'Science & Labs',
    categoryHi: 'विज्ञान एवं प्रयोगशालाएं',
    captionEn: 'Students fabricating innovative working science models on solar irrigation, smart rainwater harvesting, and eco-friendly tribal inventions.',
    captionHi: 'सौर सिंचाई, वर्षा जल संचयन एवं जनजातीय नवाचारों पर आधारित कार्यशील विज्ञान मॉडल तैयार करते विद्यार्थी।',
    date: 'Session 2026–27',
    location: 'Innovation Lab Hall',
  },

  // 3. Sports & Athletics Section (5 photos)
  {
    id: 'sports-track',
    url: 'https://images.unsplash.com/photo-1461896836934-ffe607ba8211?auto=format&fit=crop&w=1200&q=80',
    titleEn: '400m Athletic Track & Morning Conditioning Ground',
    titleHi: '४०० मीटर एथलेटिक ट्रैक एवं प्रातःकालीन खेल परिसर',
    category: 'Sports & Athletics',
    categoryEn: 'Sports & Athletics',
    categoryHi: 'खेलकूद व एथलेटिक्स',
    captionEn: 'Standard athletic running track, sprint lanes, and morning physical conditioning arena where daily Surya Namaskar, endurance running, and track events take place.',
    captionHi: '४०० मीटर मानक धावन ट्रैक, प्रातःकालीन योगाभ्यास, दौड़ एवं संभाग स्तरीय खेलकूद प्रशिक्षण स्थल।',
    date: 'Daily Morning Conditioning',
    location: 'Sports & Athletics Stadium',
    isCover: true,
  },
  
  {
    id: 'sports-yoga-surya',
    url: 'https://images.unsplash.com/photo-1545205597-3d9d02c29597?auto=format&fit=crop&w=1200&q=80',
    titleEn: 'Daily Morning Surya Namaskar & Yoga Arena',
    titleHi: 'दैनिक प्रातःकालीन सूर्य नमस्कार एवं योगाभ्यास परिसर',
    category: 'Sports & Athletics',
    categoryEn: 'Sports & Athletics',
    categoryHi: 'खेलकूद व एथलेटिक्स',
    captionEn: '480 residential students participating in disciplined morning Pranayama, Surya Namaskar, and physical fitness conditioning.',
    captionHi: 'समस्त आवासीय विद्यार्थियों द्वारा प्रतिदिन प्रातः ६:०० बजे किया जाने वाला अनुशासित योगाभ्यास एवं प्राणायाम।',
    date: 'Daily Morning Routine',
    location: 'Amphitheatre Lawn',
  },

  // 4. Music & Art Section (4 photos)
  {
    id: 'music-sangeet-shala',
    url: 'https://images.unsplash.com/photo-1511671782779-c97d3d27a1d4?auto=format&fit=crop&w=1200&q=80',
    titleEn: 'Sangeet Shala: Classical & Traditional Tribal Folk Music Room',
    titleHi: 'संगीत शाला: शास्त्रीय संगीत एवं जनजातीय पारंपरिक वाद्ययंत्र कक्ष',
    category: 'Music & Art',
    categoryEn: 'Music & Art',
    categoryHi: 'संगीत एवं कला',
    captionEn: 'Equipped with harmoniums, tabla pairs, dholak, keyboard synthesizers, flutes, and traditional Gond tribal percussion instruments where residential scholars receive vocal and instrumental training under specialized instructors.',
    captionHi: 'हारमोनियम, तबला, ढोलक, सिंथेसाइज़र, बांसुरी एवं पारंपरिक जनजातीय मांदर-नगाड़ा से सुसज्जित संगीत कक्ष, जहां विद्यार्थियों को गायन व वादन का नियमित प्रशिक्षण दिया जाता है।',
    date: 'Session 2026–27',
    location: 'Ground Floor, Cultural & Performing Arts Wing',
    featured: true,
    isCover: true,
  },
  {
    id: 'fine-arts-gond-studio',
    url: 'https://images.unsplash.com/photo-1460661419201-fd4cecdf8a8b?auto=format&fit=crop&w=1200&q=80',
    titleEn: 'Fine Arts Studio & Indigenous Gond Tribal Painting Center',
    titleHi: 'ललित कला एवं पारंपरिक गोंड जनजातीय चित्रकला कार्यशाला',
    category: 'Music & Art',
    categoryEn: 'Music & Art',
    categoryHi: 'संगीत एवं कला',
    captionEn: 'Dedicated creative atelier for canvas painting, water colors, sketching, clay modelling, and the preservation and learning of traditional Gondwana tribal folk motifs.',
    captionHi: 'कैनवास पेंटिंग, जलरंग, रेखाचित्र, मूर्तिकला एवं गोंड जनजातीय लोक कला व पारंपरिक भित्ति चित्रों के अभ्यास एवं संरक्षण हेतु समर्पित कला दीर्घा।',
    date: 'Session 2026–27',
    location: 'Arts & Crafts Studio, Heritage Wing',
    featured: true,
  },
  {
    id: 'tribal-craft-orchestra',
    url: 'https://images.unsplash.com/photo-1514320291840-2e0a9bf2a9ae?auto=format&fit=crop&w=1200&q=80',
    titleEn: 'Instrumental Orchestra & Tribal Rhythm Practice Session',
    titleHi: 'वाद्य संगीत आर्केस्ट्रा एवं जनजातीय ताल अभ्यास सत्र',
    category: 'Music & Art',
    categoryEn: 'Music & Art',
    categoryHi: 'संगीत एवं कला',
    captionEn: 'Students practicing tribal rhythms, group choir harmonizing, and instrumental orchestration for state and national EMRS cultural competitions.',
    captionHi: 'राज्य एवं राष्ट्रीय ईएमआरएस सांस्कृतिक प्रतियोगिताओं हेतु समूह गायन, ताल वाद्य एवं सामूहिक संगीत की तैयारी करते विद्यार्थी।',
    date: 'Session 2026–27',
    location: 'Amphitheatre Rehearsal Stage',
  },
  {
    id: 'art-pottery-craft',
    url: 'https://images.unsplash.com/photo-1565193566173-7a0ee3dbe261?auto=format&fit=crop&w=1200&q=80',
    titleEn: 'Clay Modeling, Terracotta & Traditional Handicraft Studio',
    titleHi: 'मृत्तिका शिल्पकला एवं टेराकोटा हस्तशिल्प स्टूडियो',
    category: 'Music & Art',
    categoryEn: 'Music & Art',
    categoryHi: 'संगीत एवं कला',
    captionEn: 'Students creating organic clay figurines, traditional earthen diyas, pots, and indigenous tribal craft artifacts.',
    captionHi: 'पारंपरिक मिट्टी के बर्तन, मूर्तियां एवं जनजातीय हस्तशिल्प कलाकृतियां तैयार करने हेतु समर्पित मृत्तिका कार्यशाला।',
    date: 'Session 2026–27',
    location: 'Craft Workshop Block',
  },

  // 5. Campus & Infrastructure Section (4 photos)
  {
    id: 'campus-aerial',
    url: 'https://images.unsplash.com/photo-1562774053-701939374585?auto=format&fit=crop&w=1200&q=80',
    titleEn: 'Satpura Foothills 18.5-Acre Eco-Campus & Academic Complex',
    titleHi: 'सतपुड़ा पर्वतमाला अंचल में स्थित १८.५ एकड़ हरित परिसर',
    category: 'Campus & Infrastructure',
    categoryEn: 'Campus & Infrastructure',
    categoryHi: 'परिसर एवं भवन',
    captionEn: 'Nestled beside NH-46 in Shahpur, Betul with clean forest air, student gardens, power backups, and lush green open courtyards designed for holistic residential learning.',
    captionHi: 'एनएच-४६ शाहपुर, बैतूल में स्थित १८.५ एकड़ का प्रदूषण-मुक्त हरित परिसर, ऊर्जा एवं आधुनिक शैक्षणिक भवन।',
    date: 'Annual Overview 2026–27',
    location: 'Main Institutional Campus, Shahpur',
    isCover: true,
  },
  {
    id: 'library-raghunath',
    url: 'https://images.unsplash.com/photo-1521587760476-6c12a4b040da?auto=format&fit=crop&w=1200&q=80',
    titleEn: 'Pandit Raghunath Shah Central Library & Reading Hall',
    titleHi: 'पंडित रघुनाथ शाह केंद्रीय पुस्तकालय एवं वाचनालय',
    category: 'Campus & Infrastructure',
    categoryEn: 'Campus & Infrastructure',
    categoryHi: 'परिसर एवं भवन',
    captionEn: 'Stocked with 1,840+ curricular volumes, reference texts for NEET/JEE entrance examinations, daily national periodicals, and tribal Gondwana folklore literature.',
    captionHi: '१,८४० से अधिक ज्ञानवर्धक पुस्तकें, प्रतियोगी परीक्षा संदर्भ ग्रंथ, दैनिक समाचार पत्र एवं वाचनालय कक्ष।',
    date: 'Daily Study Hours',
    location: 'Central Library Hall',
  },
  {
    id: 'campus-solar-green',
    url: 'https://images.unsplash.com/photo-1509391365360-2e959784a276?auto=format&fit=crop&w=1200&q=80',
    titleEn: 'Eco-Campus Rooftop Solar Power Plant & Sustainable Infrastructure',
    titleHi: 'पर्यावरण-अनुकूल सौर ऊर्जा संयंत्र एवं हरित अवसंरचना',
    category: 'Campus & Infrastructure',
    categoryEn: 'Campus & Infrastructure',
    categoryHi: 'परिसर एवं भवन',
    captionEn: '50 kW clean solar photovoltaic installation powering campus lighting, water pumps, and computer labs with zero carbon emissions.',
    captionHi: '५० किलोवाट स्वच्छ सौर ऊर्जा संयंत्र जो सम्पूर्ण विद्यालय परिसर, पेयजल आपूर्ति एवं प्रयोगशालाओं को निर्बाध बिजली प्रदान करता है।',
    date: 'Session 2026–27',
    location: 'Hostel & Academic Rooftops',
  },
  {
    id: 'campus-botanical-garden',
    url: 'https://images.unsplash.com/photo-1585320806297-9794b3e4eeae?auto=format&fit=crop&w=1200&q=80',
    titleEn: 'Herbal Botanical Garden & Landscaped Courtyards',
    titleHi: 'औषधीय वनस्पति उद्यान एवं सुसज्जित हरित वाटिका',
    category: 'Campus & Infrastructure',
    categoryEn: 'Campus & Infrastructure',
    categoryHi: 'परिसर एवं भवन',
    captionEn: 'Educational herbal nursery containing indigenous Satpura medicinal plants, neem grooves, and flowering courtyards maintained by students.',
    captionHi: 'सतपुड़ा अंचल के पारंपरिक औषधीय पौधों, नीम व छायादार वृक्षों से युक्त विद्यार्थियों द्वारा संवर्धित वनस्पति वाटिका।',
    date: 'Session 2026–27',
    location: 'Campus Central Quadrangle',
  },

  // 6. Cultural & Assembly Section (4 photos)
  {
    id: 'saraswati-assembly',
    url: 'https://images.unsplash.com/photo-1523240795612-9a054b0db644?auto=format&fit=crop&w=1200&q=80',
    titleEn: 'Saraswati Open-Air Amphitheatre Morning Assembly',
    titleHi: 'सरस्वती खुला रंगमंच एवं त्रिभाषी प्रातःकालीन प्रार्थना सभा',
    category: 'Cultural & Assembly',
    categoryEn: 'Cultural & Assembly',
    categoryHi: 'सांस्कृतिक व प्रार्थना सभा',
    captionEn: 'Central open-air assembly ground where scholars gather for trilingual morning prayer, news dissemination in Hindi, English and Sanskrit, and daily inspirational addresses.',
    captionHi: 'दैनिक सर्वधर्म प्रार्थना, त्रिभाषी समाचार वाचन एवं राष्ट्रीय एकता संकल्प हेतु खुला रंगमंच।',
    date: 'Daily 07:30 AM Routine',
    location: 'Central Amphitheatre',
    isCover: true,
  },
  {
    id: 'tribal-heritage-fest',
    url: 'https://images.unsplash.com/photo-1514525253161-7a46d19cd819?auto=format&fit=crop&w=1200&q=80',
    titleEn: 'Gond & Korku Traditional Cultural Presentation',
    titleHi: 'गोंड एवं कोरकू जनजातीय लोक संस्कृति व संगीत उत्सव',
    category: 'Cultural & Assembly',
    categoryEn: 'Cultural & Assembly',
    categoryHi: 'सांस्कृतिक व प्रार्थना सभा',
    captionEn: 'Students performing traditional Gond Saila and Korku Gadli folk dances during National Tribal Pride Week and Annual Vidyalaya Foundation Day.',
    captionHi: 'जनजातीय गौरव दिवस एवं विद्यालय स्थापना दिवस पर विद्यार्थियों द्वारा प्रस्तुत पारंपरिक लोक नृत्य एवं संगीत।',
    date: 'Tribal Pride Day Celebration',
    location: 'Vidyalaya Cultural Stage',
  },
  {
    id: 'cultural-national-day',
    url: 'https://images.unsplash.com/photo-1532375810709-75b1da00537c?auto=format&fit=crop&w=1200&q=80',
    titleEn: 'Independence & Republic Day Ceremonial Parade',
    titleHi: 'स्वतंत्रता दिवस एवं गणतंत्र दिवस परेड व ध्वजारोहण समारोह',
    category: 'Cultural & Assembly',
    categoryEn: 'Cultural & Assembly',
    categoryHi: 'सांस्कृतिक व प्रार्थना सभा',
    captionEn: 'Smartly turned-out NCC and House contingents marching in synchronized salute during national festival celebrations.',
    captionHi: 'राष्ट्रीय पर्वों पर चारों सदनों के विद्यार्थियों द्वारा प्रस्तुत अनुशासित मार्च पास्ट, ध्वजारोहण एवं राष्ट्रभक्ति कार्यक्रम।',
    date: 'National Festivals 2026',
    location: 'Main Parade Ground',
  },
  {
    id: 'cultural-birsa-munda',
    url: 'https://images.unsplash.com/photo-1511578314322-379afb476865?auto=format&fit=crop&w=1200&q=80',
    titleEn: 'Bhagwan Birsa Munda Janjatiya Gaurav Diwas',
    titleHi: 'भगवान बिरसा मुंडा जनजातीय गौरव दिवस समारोह',
    category: 'Cultural & Assembly',
    categoryEn: 'Cultural & Assembly',
    categoryHi: 'सांस्कृतिक व प्रार्थना सभा',
    captionEn: 'Special assembly commemorating tribal freedom fighters, historical exhibitions on Veer Birsa Munda, Rani Durgavati and Tantya Bhil.',
    captionHi: 'जनजातीय स्वतंत्रता सेनानियों के गौरवशाली इतिहास, प्रदर्शनी एवं प्रेरक व्याख्यान का विशेष समारोह।',
    date: '15 November 2026',
    location: 'Auditorium Hall',
  },

  // 7. Hostel & Dining Section (4 photos)
  {
    id: 'dining-annapurna',
    url: 'https://images.unsplash.com/photo-1555396273-367ea4eb4db5?auto=format&fit=crop&w=1200&q=80',
    titleEn: 'Annapurna Central Dining Hall & Balanced Nutrition',
    titleHi: 'अन्नपूर्णा केंद्रीय भोजनालय एवं संतुलित पोषण आहार',
    category: 'Hostel & Dining',
    categoryEn: 'Hostel & Dining',
    categoryHi: 'छात्रावास एवं मेस',
    captionEn: 'Spacious dining facility serving 480 residential scholars warm hygienic meals with fortified dairy, sprouted pulses, regional millet dishes, and fresh vegetables.',
    captionHi: '४८० छात्र-छात्राओं हेतु स्वच्छ व पौष्टिक भोजन, अंकुरित अनाज, दुग्ध एवं संतुलित पोषक आहार वितरण व्यवस्था।',
    date: 'Daily Meal Routine',
    location: 'Annapurna Dining Block',
    isCover: true,
  },
  {
    id: 'hostel-dormitories',
    url: 'https://images.unsplash.com/photo-1555854877-bab0e564b8d5?auto=format&fit=crop&w=1200&q=80',
    titleEn: 'Brahmaputra, Godavari, Ganga & Tapi Resident Dormitories',
    titleHi: 'ब्रह्मपुत्र, गोदावरी, गंगा एवं तापी सदन आवासीय छात्रावास',
    category: 'Hostel & Dining',
    categoryEn: 'Hostel & Dining',
    categoryHi: 'छात्रावास एवं मेस',
    captionEn: 'Hygienic 4-bedded dormitory cubicles for 240 boys and 240 girls, furnished with individual study tables, storage lockers, solar heated water, and round-the-clock warden supervision.',
    captionHi: '२४० बालक एवं २४० बालिकाओं हेतु पृथक आवासीय कक्ष, अध्ययन मेज, सुरक्षा एवं सतत वार्डन संरक्षण।',
    date: 'Residential Living 2026–27',
    location: 'Boys & Girls Hostel Blocks',
  },
  {
    id: 'hostel-steam-kitchen',
    url: 'https://images.unsplash.com/photo-1556910103-1c02745aae4d?auto=format&fit=crop&w=1200&q=80',
    titleEn: 'Automated Hygienic Steam Cooking Mess Kitchen',
    titleHi: 'स्वचालित स्वच्छ भाप रसोई एवं आधुनिक पाकशाला',
    category: 'Hostel & Dining',
    categoryEn: 'Hostel & Dining',
    categoryHi: 'छात्रावास एवं मेस',
    captionEn: 'Stainless steel industrial steam kettles, automated chapati makers, and UV-purified RO drinking water plant ensuring highest safety standards.',
    captionHi: 'स्टेनलेस स्टील स्टीम कुकर, स्वचालित रोटी मेकर एवं यूवी-आरओ शुद्ध पेयजल संयंत्र से युक्त आधुनिक भोजनालय रसोई।',
    date: 'Session 2026–27',
    location: 'Mess Kitchen Wing',
  },
  {
    id: 'hostel-evening-study',
    url: 'https://images.unsplash.com/photo-1497633762265-9d179a990aa6?auto=format&fit=crop&w=1200&q=80',
    titleEn: 'Supervised House Evening Self-Study & Common Room',
    titleHi: 'सदन सायंकालीन स्वाध्याय एवं सामूहिक अध्ययन कक्ष',
    category: 'Hostel & Dining',
    categoryEn: 'Hostel & Dining',
    categoryHi: 'छात्रावास एवं मेस',
    captionEn: 'Residential scholars engaged in disciplined evening remedial study from 6:30 PM to 8:30 PM guided by resident teachers and house mentors.',
    captionHi: 'आवासीय शिक्षकों एवं हाउस मेंटर्स के मार्गदर्शन में प्रतिदिन सायं ६:३० से ८:३० बजे तक संचालित अनुशासित स्वाध्याय सत्र।',
    date: 'Daily Evening Schedule',
    location: 'Hostel Study Halls',
  },
];

const DEFAULT_SECTION_META: GallerySectionMeta = {
  badgeEn: 'CAMPUS PHOTO GALLERY • SATPURA ECO-CAMPUS',
  badgeHi: 'विद्यालय छायाचित्र वीथिका • परिसर दर्शन',
  titleEn: 'Campus Life & Infrastructure Photo Gallery',
  titleHi: 'ईएमआरएस शाहपुर छायाचित्र वीथिका',
  descEn: 'A visual showcase of our 18.5-acre campus in Shahpur, Betul. Each section contains multiple authentic photographs documenting our high-tech laboratories, sports stadiums, arts studios, residential dormitories, and cultural assemblies.',
  descHi: 'कम्प्यूटर साइंस व आईसीटी लैब, विज्ञान प्रयोगशालाएं, खेलकूद परिसर, संगीत एवं कला कक्ष, छात्रावास एवं सांस्कृतिक कार्यक्रमों की जीवंत झलकियां। प्रत्येक सेक्शन में एक मुख्य फोटो और अंदर संपूर्ण फोटो संग्रह उपलब्ध है।',
};

export const BASE_CATEGORY_OPTIONS = [
  {
    id: 'Computer Science & ICT',
    labelEn: 'Computer Science & ICT',
    labelHi: 'कम्प्यूटर व आईटी लैब',
    icon: Cpu,
    descEn: 'High-tech computer lab, coding terminals, robotics and smart classrooms.',
    descHi: '५० कंप्यूटर टर्मिनल, पायथन कोडिंग, रोबोटिक्स एवं डिजिटल स्मार्ट क्लासरूम।',
  },
  {
    id: 'Science & Labs',
    labelEn: 'Science & Composite Labs',
    labelHi: 'विज्ञान व प्रयोगशालाएं',
    icon: Microscope,
    descEn: 'Physics, chemistry, biology specimen microscopy, and Atal tinkering innovation.',
    descHi: 'भौतिकी, रसायन, जीव विज्ञान सूक्ष्मदर्शी लैब एवं अटल टिंकरिंग केंद्र।',
  },
  {
    id: 'Sports & Athletics',
    labelEn: 'Sports & Athletics',
    labelHi: 'खेलकूद व एथलेटिक्स',
    icon: Trophy,
    descEn: '400m running track, kabaddi championship, tribal archery and sports courts.',
    descHi: '४०० मीटर धावन ट्रैक, कबड्डी, पारंपरिक तीरंदाजी एवं बास्केटबॉल कोर्ट।',
  },
  {
    id: 'Music & Art',
    labelEn: 'Music & Art',
    labelHi: 'संगीत एवं कला',
    icon: Music,
    descEn: 'Sangeet Shala, indigenous Gond tribal painting, orchestra and pottery crafts.',
    descHi: 'शास्त्रीय संगीत, गोंड पारंपरिक चित्रकला, वाद्य आर्केस्ट्रा एवं मृत्तिका कला।',
  },
  {
    id: 'Campus & Infrastructure',
    labelEn: 'Campus & Buildings',
    labelHi: 'परिसर एवं भवन',
    icon: Building,
    descEn: '18.5-acre eco-campus, central library, solar power and botanical gardens.',
    descHi: '१८.५ एकड़ हरित परिसर, केंद्रीय पुस्तकालय, सौर संयंत्र एवं औषधीय वाटिका।',
  },
  {
    id: 'Cultural & Assembly',
    labelEn: 'Cultural & Assembly',
    labelHi: 'सांस्कृतिक व प्रार्थना',
    icon: Palette,
    descEn: 'Saraswati amphitheatre, Gond folk dance, national day parades and tribal pride fests.',
    descHi: 'सरस्वती खुला रंगमंच, गोंड-कोरकू लोकनृत्य, राष्ट्रीय पर्व परेड एवं जनजातीय गौरव।',
  },
  {
    id: 'Hostel & Dining',
    labelEn: 'Hostel & Dining',
    labelHi: 'छात्रावास एवं मेस',
    icon: Home,
    descEn: 'Annapurna dining hall, balanced nutrition, resident dormitories and steam kitchen.',
    descHi: 'अन्नपूर्णा भोजनालय, पौष्टिक भोजन, चारों सदनों के छात्रावास एवं स्वच्छ स्टीम रसोई।',
  },
];

export interface SectionAlbum {
  id: string;
  labelEn: string;
  labelHi: string;
  descEn: string;
  descHi: string;
  icon: React.ComponentType<{ className?: string }>;
  coverPhoto: StoredGalleryPhoto;
  photos: StoredGalleryPhoto[];
}

export const PhotoGallerySection: React.FC<PhotoGallerySectionProps> = ({ lang, isAdmin }) => {
  // Master photos list
  const [photos, setPhotos] = useState<StoredGalleryPhoto[]>(DEFAULT_GALLERY_PHOTOS);
  const [sectionMeta, setSectionMeta] = useState<GallerySectionMeta>(DEFAULT_SECTION_META);
  const [selectedCategory, setSelectedCategory] = useState<string>('All');
  const [searchQuery, setSearchQuery] = useState<string>('');

  // View Mode: 'album' (1 photo per section on front, click to open all inside) or 'grid' (all photos)
  const [viewMode, setViewMode] = useState<'album' | 'grid'>('album');

  // Active opened Album modal state ("aur uske ander aur photos honge")
  const [activeAlbumId, setActiveAlbumId] = useState<string | null>(null);

  // Fullscreen Lightbox state
  const [lightboxIndex, setLightboxIndex] = useState<number | null>(null);
  const [lightboxPhotoList, setLightboxPhotoList] = useState<StoredGalleryPhoto[]>([]);

  // Modals state
  const [isUploadModalOpen, setIsUploadModalOpen] = useState(false);
  const [editingPhoto, setEditingPhoto] = useState<StoredGalleryPhoto | null>(null);
  const [isEditSectionModalOpen, setIsEditSectionModalOpen] = useState(false);
  const [isResetConfirmOpen, setIsResetConfirmOpen] = useState(false);

  useEffect(() => {
    if (!isAdmin) {
      setIsUploadModalOpen(false);
      setEditingPhoto(null);
      setIsEditSectionModalOpen(false);
      setIsResetConfirmOpen(false);
    }
  }, [isAdmin]);

  // Form state for Adding Photo / Video
  const [addMediaType, setAddMediaType] = useState<'image' | 'video'>('image');
  const [addPhotoFile, setAddPhotoFile] = useState<File | null>(null);
  const [addPhotoUrl, setAddPhotoUrl] = useState('');
  const [addTitleEn, setAddTitleEn] = useState('');
  const [addTitleHi, setAddTitleHi] = useState('');
  const [addCategory, setAddCategory] = useState('Computer Science & ICT');
  const [addCustomCategory, setAddCustomCategory] = useState('');
  const [addCaptionEn, setAddCaptionEn] = useState('');
  const [addCaptionHi, setAddCaptionHi] = useState('');
  const [addLocation, setAddLocation] = useState('EMRS Shahpur Campus');
  const [addDate, setAddDate] = useState('Session 2026–27');
  const [addDuration, setAddDuration] = useState('');
  const [addFeatured, setAddFeatured] = useState(false);
  const [addAsCover, setAddAsCover] = useState(false);
  const [addPreviewUrl, setAddPreviewUrl] = useState<string | null>(null);
  const [isSubmittingAdd, setIsSubmittingAdd] = useState(false);
  const [isOptimizingAddFile, setIsOptimizingAddFile] = useState(false);

  // Form state for Editing Photo / Video
  const [editMediaType, setEditMediaType] = useState<'image' | 'video'>('image');
  const [editFile, setEditFile] = useState<File | null>(null);
  const [editUrl, setEditUrl] = useState('');
  const [editTitleEn, setEditTitleEn] = useState('');
  const [editTitleHi, setEditTitleHi] = useState('');
  const [editCategory, setEditCategory] = useState('');
  const [editCustomCategory, setEditCustomCategory] = useState('');
  const [editCaptionEn, setEditCaptionEn] = useState('');
  const [editCaptionHi, setEditCaptionHi] = useState('');
  const [editLocation, setEditLocation] = useState('');
  const [editDate, setEditDate] = useState('');
  const [editDuration, setEditDuration] = useState('');
  const [editFeatured, setEditFeatured] = useState(false);
  const [editIsCover, setEditIsCover] = useState(false);
  const [editPreviewUrl, setEditPreviewUrl] = useState<string | null>(null);
  const [isSubmittingEdit, setIsSubmittingEdit] = useState(false);
  const [isOptimizingEditFile, setIsOptimizingEditFile] = useState(false);

  // Form state for Section Meta Editing
  const [metaBadgeEn, setMetaBadgeEn] = useState('');
  const [metaBadgeHi, setMetaBadgeHi] = useState('');
  const [metaTitleEn, setMetaTitleEn] = useState('');
  const [metaTitleHi, setMetaTitleHi] = useState('');
  const [metaDescEn, setMetaDescEn] = useState('');
  const [metaDescHi, setMetaDescHi] = useState('');
  const [isSubmittingMeta, setIsSubmittingMeta] = useState(false);

  // Toast notification
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const [highlightPhotoId, setHighlightPhotoId] = useState<string | null>(null);

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 3800);
  };

  const [isReloadingGallery, setIsReloadingGallery] = useState(false);
  const [deleteConfirmPhotoId, setDeleteConfirmPhotoId] = useState<string | null>(null);

  // 1. Initial Load of Permanent Data & Event Listeners
  useEffect(() => {
    loadPermanentGalleryPhotos(DEFAULT_GALLERY_PHOTOS).then((saved) => {
      setPhotos(saved);
    });
    loadGallerySectionMeta(DEFAULT_SECTION_META).then((meta) => {
      setSectionMeta(meta);
    });

    const handleGalleryUpdated = (e: Event) => {
      const customEvent = e as CustomEvent<StoredGalleryPhoto[]>;
      if (customEvent.detail && Array.isArray(customEvent.detail)) {
        setPhotos(customEvent.detail);
      }
    };

    window.addEventListener('emrs_gallery_photos_updated', handleGalleryUpdated);
    return () => {
      window.removeEventListener('emrs_gallery_photos_updated', handleGalleryUpdated);
    };
  }, []);

  // 2. Compute dynamic category meta list
  const allCategories = useMemo(() => {
    const list = [...BASE_CATEGORY_OPTIONS];
    const knownIds = new Set(list.map((c) => c.id.toLowerCase()));

    photos.forEach((p) => {
      if (p.category && !knownIds.has(p.category.toLowerCase())) {
        knownIds.add(p.category.toLowerCase());
        list.push({
          id: p.category,
          labelEn: p.categoryEn || p.category,
          labelHi: p.categoryHi || p.category,
          icon: Tag,
          descEn: `${p.category} collection at EMRS Shahpur.`,
          descHi: `ईएमआरएस शाहपुर में ${p.category} का छायाचित्र संग्रह।`,
        });
      }
    });

    return list;
  }, [photos]);

  // 3. Group photos into Albums (one per section with single primary cover photo)
  const sectionAlbums = useMemo<SectionAlbum[]>(() => {
    const albumMap = new Map<string, SectionAlbum>();

    // Initialize all base categories in their defined order
    allCategories.forEach((cat) => {
      const categoryPhotos = photos.filter((p) => {
        if (!p.category) return false;
        return (
          p.category.toLowerCase().trim() === cat.id.toLowerCase().trim() ||
          (cat.id === 'Computer Science & ICT' &&
            p.category.toLowerCase().includes('ict')) ||
          (cat.id === 'Science & Labs' &&
            p.category.toLowerCase().includes('science'))
        );
      });

      if (categoryPhotos.length > 0) {
        // Pick cover photo: either marked isCover, or featured, or first photo
        const cover =
          categoryPhotos.find((p) => p.isCover) ||
          categoryPhotos.find((p) => p.featured) ||
          categoryPhotos[0];

        albumMap.set(cat.id, {
          id: cat.id,
          labelEn: cat.labelEn,
          labelHi: cat.labelHi,
          descEn: cat.descEn,
          descHi: cat.descHi,
          icon: cat.icon || Folder,
          coverPhoto: cover,
          photos: categoryPhotos,
        });
      }
    });

    // Check if any photos belong to categories not captured yet
    photos.forEach((p) => {
      if (p.category) {
        const found = Array.from(albumMap.values()).some((alb) =>
          alb.photos.some((item) => item.id === p.id)
        );
        if (!found) {
          const catId = p.category;
          if (!albumMap.has(catId)) {
            const catPhotos = photos.filter((item) => item.category === catId);
            const cover =
              catPhotos.find((item) => item.isCover) ||
              catPhotos.find((item) => item.featured) ||
              catPhotos[0];

            albumMap.set(catId, {
              id: catId,
              labelEn: p.categoryEn || catId,
              labelHi: p.categoryHi || catId,
              descEn: `${catId} photo collection.`,
              descHi: `${catId} छायाचित्र संग्रह।`,
              icon: Folder,
              coverPhoto: cover,
              photos: catPhotos,
            });
          }
        }
      }
    });

    return Array.from(albumMap.values());
  }, [photos, allCategories]);

  // Filtered albums based on search query or selected tab
  const filteredAlbums = useMemo(() => {
    return sectionAlbums.filter((album) => {
      const matchesCat =
        selectedCategory === 'All' ? true : album.id === selectedCategory;

      const q = searchQuery.toLowerCase().trim();
      if (!q) return matchesCat;

      const matchesAlbum =
        album.labelEn.toLowerCase().includes(q) ||
        album.labelHi.toLowerCase().includes(q) ||
        album.descEn.toLowerCase().includes(q) ||
        album.descHi.toLowerCase().includes(q) ||
        album.photos.some(
          (p) =>
            p.titleEn.toLowerCase().includes(q) ||
            p.titleHi.toLowerCase().includes(q) ||
            p.captionEn.toLowerCase().includes(q) ||
            p.captionHi.toLowerCase().includes(q) ||
            p.location.toLowerCase().includes(q)
        );

      return matchesCat && matchesAlbum;
    });
  }, [sectionAlbums, selectedCategory, searchQuery]);

  // Filtered photos for flat grid view
  const filteredPhotos = useMemo(() => {
    return photos.filter((photo) => {
      const isCustomPhoto = !!(
        photo.isCustom ||
        photo.id.startsWith('photo-') ||
        photo.id.startsWith('custom-')
      );
      const matchesCat =
        selectedCategory === 'All'
          ? true
          : selectedCategory === '__CUSTOM__'
          ? isCustomPhoto
          : photo.category === selectedCategory;

      const q = searchQuery.toLowerCase().trim();
      if (!q) return matchesCat;

      const matchesQuery =
        photo.titleEn.toLowerCase().includes(q) ||
        photo.titleHi.toLowerCase().includes(q) ||
        photo.captionEn.toLowerCase().includes(q) ||
        photo.captionHi.toLowerCase().includes(q) ||
        photo.category.toLowerCase().includes(q) ||
        photo.location.toLowerCase().includes(q);

      return matchesCat && matchesQuery;
    });
  }, [photos, selectedCategory, searchQuery]);

  // Active opened Album object
  const activeAlbum = useMemo(() => {
    if (!activeAlbumId) return null;
    return sectionAlbums.find((a) => a.id === activeAlbumId) || null;
  }, [activeAlbumId, sectionAlbums]);

  // Open Fullscreen Lightbox
  const openLightbox = (photoList: StoredGalleryPhoto[], startIndex: number) => {
    setLightboxPhotoList(photoList);
    setLightboxIndex(startIndex);
  };

  const handlePrevLightbox = (e?: React.MouseEvent) => {
    e?.stopPropagation();
    if (lightboxIndex !== null && lightboxPhotoList.length > 0) {
      setLightboxIndex((prev) =>
        prev! > 0 ? prev! - 1 : lightboxPhotoList.length - 1
      );
    }
  };

  const handleNextLightbox = (e?: React.MouseEvent) => {
    e?.stopPropagation();
    if (lightboxIndex !== null && lightboxPhotoList.length > 0) {
      setLightboxIndex((prev) =>
        prev! < lightboxPhotoList.length - 1 ? prev! + 1 : 0
      );
    }
  };

  // Keyboard navigation for lightbox
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (lightboxIndex === null) return;
      if (e.key === 'Escape') setLightboxIndex(null);
      if (e.key === 'ArrowLeft') handlePrevLightbox();
      if (e.key === 'ArrowRight') handleNextLightbox();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [lightboxIndex, lightboxPhotoList.length]);

  // -------------------------------------------------------------
  // SET A PHOTO AS SECTION COVER PHOTO (PERMANENT)
  // -------------------------------------------------------------
  const handleSetCoverPhoto = async (photo: StoredGalleryPhoto, e?: React.MouseEvent) => {
    e?.stopPropagation();
    try {
      const updatedList = photos.map((p) => {
        if (p.category === photo.category) {
          return {
            ...p,
            isCover: p.id === photo.id,
            updatedAt: p.id === photo.id ? Date.now() : p.updatedAt,
          };
        }
        return p;
      });

      const savedList = await savePermanentGalleryPhotos(updatedList);
      setPhotos(savedList);

      showToast(
        isFirestoreQuotaExhausted()
          ? lang === 'hi'
            ? `"${photo.titleHi || photo.titleEn}" पोर्टल पर सहेजा गया (क्लाउड कोटा कल रीसेट होगा)`
            : `"${photo.titleEn}" saved locally as cover (Cloud quota resets tomorrow)`
          : lang === 'hi'
          ? `"${photo.titleHi || photo.titleEn}" को इस सेक्शन का मुख्य कवर फोटो बनाया गया!`
          : `"${photo.titleEn}" set as the primary cover photo for this section!`
      );
    } catch (err) {
      console.error('Failed to set cover photo:', err);
      showToast(lang === 'hi' ? 'कवर फोटो सेट करने में त्रुटि' : 'Error setting cover photo');
    }
  };

  // -------------------------------------------------------------
  // OPEN EDIT PHOTO / VIDEO MODAL
  // -------------------------------------------------------------
  const handleOpenEditPhoto = (photo: StoredGalleryPhoto, e?: React.MouseEvent) => {
    e?.stopPropagation();
    const itemIsVideo = isVideoItem(photo);
    setEditingPhoto(photo);
    setEditMediaType(itemIsVideo ? 'video' : 'image');
    setEditUrl(photo.url);
    setEditPreviewUrl(photo.url);
    setEditFile(null);
    setEditTitleEn(photo.titleEn);
    setEditTitleHi(photo.titleHi);
    setEditCategory(photo.category);
    setEditCustomCategory('');
    setEditCaptionEn(photo.captionEn);
    setEditCaptionHi(photo.captionHi);
    setEditLocation(photo.location);
    setEditDate(photo.date);
    setEditDuration(photo.duration || '');
    setEditFeatured(!!photo.featured);
    setEditIsCover(!!photo.isCover);
  };

  // -------------------------------------------------------------
  // SAVE EDITED PHOTO / VIDEO (PERMANENT)
  // -------------------------------------------------------------
  const handleSaveEditedPhoto = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingPhoto) return;

    setIsSubmittingEdit(true);
    try {
      let finalUrl = editPreviewUrl || editingPhoto.url;
      let finalMediaType: 'image' | 'video' = editMediaType;

      if (editFile) {
        if (isVideoFileSelected(editFile)) {
          finalMediaType = 'video';
          const uploaded = await uploadVideoToServer(editFile);
          finalUrl = uploaded.url;
        } else {
          finalMediaType = 'image';
          if (editPreviewUrl && editPreviewUrl.startsWith('data:image/')) {
            finalUrl = editPreviewUrl;
          } else {
            finalUrl = await optimizeGalleryPhoto(editFile);
          }
        }
      } else if (editUrl.trim()) {
        const candidate = editUrl.trim();
        if (!isSafeMediaUrl(candidate)) {
          showToast(
            lang === 'hi'
              ? 'कृपया मान्य http/https या पोर्टल मीडिया लिंक दर्ज करें'
              : 'Please enter a valid http:// or https:// media URL'
          );
          setIsSubmittingEdit(false);
          return;
        }
        finalUrl = candidate;
        if (isVideoMediaUrl(candidate)) {
          finalMediaType = 'video';
        }
      }

      if (isVideoMediaUrl(finalUrl)) {
        finalMediaType = 'video';
      }

      const derivedYtId = finalMediaType === 'video' ? getYouTubeId(finalUrl) : null;
      const finalThumb =
        finalMediaType === 'video'
          ? derivedYtId
            ? `https://img.youtube.com/vi/${derivedYtId}/hqdefault.jpg`
            : editingPhoto.thumbnailUrl
          : undefined;

      const finalCat =
        editCategory === '__CUSTOM__'
          ? editCustomCategory.trim() || 'General Campus'
          : editCategory || editingPhoto.category;

      const updatedPhoto: StoredGalleryPhoto = {
        ...editingPhoto,
        url: finalUrl,
        titleEn: editTitleEn.trim() || editingPhoto.titleEn,
        titleHi: editTitleHi.trim() || editTitleEn.trim() || editingPhoto.titleHi,
        category: finalCat,
        categoryEn: finalCat,
        categoryHi: finalCat,
        captionEn: editCaptionEn.trim(),
        captionHi: editCaptionHi.trim(),
        location: editLocation.trim() || editingPhoto.location,
        date: editDate.trim() || editingPhoto.date,
        featured: editFeatured,
        isCover: editIsCover,
        updatedAt: Date.now(),
        mediaType: finalMediaType,
        ...(finalThumb ? { thumbnailUrl: finalThumb } : { thumbnailUrl: undefined }),
        ...(finalMediaType === 'video' && editDuration.trim()
          ? { duration: editDuration.trim() }
          : { duration: undefined }),
      };

      const updatedList = photos.map((p) => {
        if (p.id === editingPhoto.id) return updatedPhoto;
        // If this item became cover, unset others in the same category
        if (editIsCover && p.category === finalCat) {
          return { ...p, isCover: false };
        }
        return p;
      });

      const savedList = await savePermanentGalleryPhotos(updatedList);
      setPhotos(savedList);

      if (editPreviewUrl && editPreviewUrl.startsWith('blob:')) {
        URL.revokeObjectURL(editPreviewUrl);
      }

      setHighlightPhotoId(editingPhoto.id);
      setTimeout(() => setHighlightPhotoId(null), 4000);

      showToast(
        isFirestoreQuotaExhausted()
          ? lang === 'hi'
            ? 'मीडिया पोर्टल पर सुरक्षित कर दिया गया (क्लाउड कोटा कल रीसेट होगा)'
            : 'Media saved locally (Cloud Firestore daily quota reached — resets tomorrow)'
          : finalMediaType === 'video'
          ? lang === 'hi'
            ? 'वीडियो परिवर्तन सर्वर एवं पोर्टल पर स्थायी रूप से सुरक्षित!'
            : 'Video changes permanently saved to server & portal!'
          : lang === 'hi'
          ? 'छायाचित्र परिवर्तन सर्वर एवं पोर्टल पर स्थायी रूप से सुरक्षित!'
          : 'Photograph changes permanently saved to server & portal!'
      );
      setEditingPhoto(null);
    } catch (err: any) {
      console.error('Failed to update gallery item:', err);
      showToast(
        err?.message || (lang === 'hi' ? 'त्रुटि: सहेजने में विफल' : 'Error saving media')
      );
    } finally {
      setIsSubmittingEdit(false);
    }
  };

  // -------------------------------------------------------------
  // DELETE PHOTO / VIDEO (PERMANENT)
  // -------------------------------------------------------------
  const handleDeletePhoto = async (photoId: string, e?: React.MouseEvent) => {
    e?.stopPropagation();
    const updatedList = photos.filter((p) => p.id !== photoId);
    const savedList = await savePermanentGalleryPhotos(updatedList);
    setPhotos(savedList);
    setDeleteConfirmPhotoId(null);

    if (lightboxIndex !== null) {
      setLightboxIndex(null);
    }
    if (editingPhoto && editingPhoto.id === photoId) {
      setEditingPhoto(null);
    }

    showToast(
      isFirestoreQuotaExhausted()
        ? lang === 'hi'
          ? 'गैलरी आइटम पोर्टल से हटा दिया गया (क्लाउड कोटा कल रीसेट होगा)'
          : 'Gallery item deleted locally (Cloud quota resets tomorrow)'
        : lang === 'hi'
        ? 'गैलरी से स्थायी रूप से हटा दिया गया!'
        : 'Permanently deleted from gallery!'
    );
  };

  // -------------------------------------------------------------
  // ADD NEW PHOTO / VIDEO (PERMANENT)
  // -------------------------------------------------------------
  const handleOpenAddPhotoForSection = (categoryName?: string) => {
    if (categoryName) {
      setAddCategory(categoryName);
    } else if (activeAlbumId) {
      setAddCategory(activeAlbumId);
    }
    setAddMediaType('image');
    setAddPhotoFile(null);
    setAddPhotoUrl('');
    setAddPreviewUrl(null);
    setAddDuration('');
    setAddAsCover(false);
    setIsUploadModalOpen(true);
  };

  const handleAddPhotoSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!addPreviewUrl && !addPhotoUrl.trim() && !addPhotoFile) return;

    setIsSubmittingAdd(true);
    try {
      let finalUrl = addPreviewUrl || addPhotoUrl.trim();
      let finalMediaType: 'image' | 'video' = addMediaType;

      if (addPhotoFile) {
        if (isVideoFileSelected(addPhotoFile)) {
          finalMediaType = 'video';
          const uploaded = await uploadVideoToServer(addPhotoFile);
          finalUrl = uploaded.url;
        } else {
          finalMediaType = 'image';
          if (addPreviewUrl && addPreviewUrl.startsWith('data:image/')) {
            finalUrl = addPreviewUrl;
          } else {
            finalUrl = await optimizeGalleryPhoto(addPhotoFile);
          }
        }
      } else {
        const candidate = addPhotoUrl.trim();
        if (!isSafeMediaUrl(candidate)) {
          showToast(
            lang === 'hi'
              ? 'कृपया मान्य http/https मीडिया यूआरएल दर्ज करें'
              : 'Please enter a valid http:// or https:// media URL'
          );
          setIsSubmittingAdd(false);
          return;
        }
        finalUrl = candidate;
        if (isVideoMediaUrl(candidate)) {
          finalMediaType = 'video';
        }
      }

      if (isVideoMediaUrl(finalUrl)) {
        finalMediaType = 'video';
      }

      const finalCategory =
        addCategory === '__CUSTOM__'
          ? addCustomCategory.trim() || 'General Campus'
          : addCategory;

      const derivedYtId = finalMediaType === 'video' ? getYouTubeId(finalUrl) : null;
      const derivedThumb = derivedYtId
        ? `https://img.youtube.com/vi/${derivedYtId}/hqdefault.jpg`
        : undefined;

      const defaultTitleEn =
        finalMediaType === 'video'
          ? 'EMRS Shahpur Campus Video'
          : 'EMRS Shahpur Campus Photograph';
      const defaultTitleHi =
        finalMediaType === 'video'
          ? 'ईएमआरएस शाहपुर परिसर वीडियो'
          : 'ईएमआरएस शाहपुर परिसर छायाचित्र';

      const newPhotoItem: StoredGalleryPhoto = {
        id: `${finalMediaType === 'video' ? 'video' : 'photo'}-${Date.now()}`,
        url: finalUrl,
        titleEn: addTitleEn.trim() || defaultTitleEn,
        titleHi: addTitleHi.trim() || addTitleEn.trim() || defaultTitleHi,
        category: finalCategory,
        categoryEn: finalCategory,
        categoryHi: finalCategory,
        captionEn:
          addCaptionEn.trim() ||
          (finalMediaType === 'video'
            ? 'Campus video recording from EMRS Shahpur residential school.'
            : 'Photograph from EMRS Shahpur residential campus.'),
        captionHi:
          addCaptionHi.trim() ||
          (finalMediaType === 'video'
            ? 'ईएमआरएस शाहपुर परिसर का वीडियो।'
            : 'ईएमआरएस शाहपुर परिसर का छायाचित्र।'),
        date: addDate.trim() || 'Session 2026–27',
        location: addLocation.trim() || 'EMRS Shahpur Campus',
        featured: addFeatured,
        isCover: addAsCover,
        isCustom: true,
        updatedAt: Date.now(),
        mediaType: finalMediaType,
        ...(derivedThumb ? { thumbnailUrl: derivedThumb } : {}),
        ...(finalMediaType === 'video' && addDuration.trim()
          ? { duration: addDuration.trim() }
          : {}),
      };

      let updatedList = [newPhotoItem, ...photos];
      if (addAsCover) {
        updatedList = updatedList.map((p) => {
          if (p.id !== newPhotoItem.id && p.category === finalCategory) {
            return { ...p, isCover: false };
          }
          return p;
        });
      }

      const savedList = await savePermanentGalleryPhotos(updatedList);
      setPhotos(savedList);

      if (addPreviewUrl && addPreviewUrl.startsWith('blob:')) {
        URL.revokeObjectURL(addPreviewUrl);
      }

      setHighlightPhotoId(newPhotoItem.id);
      setTimeout(() => setHighlightPhotoId(null), 5000);

      showToast(
        isFirestoreQuotaExhausted()
          ? lang === 'hi'
            ? `"${finalCategory}" में सहेजा गया (क्लाउड कोटा कल रीसेट होगा)`
            : `Saved locally to "${finalCategory}" (Cloud Firestore daily quota reached — resets tomorrow)`
          : finalMediaType === 'video'
          ? lang === 'hi'
            ? `नया वीडियो "${finalCategory}" सेक्शन में स्थायी रूप से सुरक्षित!`
            : `New video permanently saved to "${finalCategory}" section!`
          : lang === 'hi'
          ? `नया छायाचित्र "${finalCategory}" सेक्शन में स्थायी रूप से सुरक्षित!`
          : `New photograph permanently saved to "${finalCategory}" section!`
      );

      setIsUploadModalOpen(false);
      // Reset form
      setAddMediaType('image');
      setAddPhotoFile(null);
      setAddPhotoUrl('');
      setAddTitleEn('');
      setAddTitleHi('');
      setAddCaptionEn('');
      setAddCaptionHi('');
      setAddDuration('');
      setAddPreviewUrl(null);
      setAddCustomCategory('');
      setAddFeatured(false);
      setAddAsCover(false);
    } catch (err: any) {
      console.error('Failed to save gallery media:', err);
      showToast(
        err?.message ||
          (lang === 'hi' ? 'त्रुटि: मीडिया सहेजने में विफल' : 'Error saving media')
      );
    } finally {
      setIsSubmittingAdd(false);
    }
  };

  // -------------------------------------------------------------
  // SAVE SECTION META
  // -------------------------------------------------------------
  const handleOpenEditSection = () => {
    setMetaBadgeEn(sectionMeta.badgeEn);
    setMetaBadgeHi(sectionMeta.badgeHi);
    setMetaTitleEn(sectionMeta.titleEn);
    setMetaTitleHi(sectionMeta.titleHi);
    setMetaDescEn(sectionMeta.descEn);
    setMetaDescHi(sectionMeta.descHi);
    setIsEditSectionModalOpen(true);
  };

  const handleSaveSectionMeta = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmittingMeta(true);
    try {
      const newMeta: GallerySectionMeta = {
        badgeEn: metaBadgeEn.trim() || sectionMeta.badgeEn,
        badgeHi: metaBadgeHi.trim() || sectionMeta.badgeHi,
        titleEn: metaTitleEn.trim() || sectionMeta.titleEn,
        titleHi: metaTitleHi.trim() || sectionMeta.titleHi,
        descEn: metaDescEn.trim() || sectionMeta.descEn,
        descHi: metaDescHi.trim() || sectionMeta.descHi,
      };

      await saveGallerySectionMeta(newMeta);
      setSectionMeta(newMeta);
      showToast(
        lang === 'hi'
          ? 'वीथिका विवरण एवं शीर्षक स्थायी रूप से सुरक्षित!'
          : 'Gallery section details permanently saved!'
      );
      setIsEditSectionModalOpen(false);
    } catch (err) {
      console.error('Failed to save section meta:', err);
      showToast(lang === 'hi' ? 'त्रुटि: सहेजने में विफल' : 'Error saving section meta');
    } finally {
      setIsSubmittingMeta(false);
    }
  };

  // -------------------------------------------------------------
  // RELOAD & RESTORE ALL PREVIOUS PHOTOS
  // -------------------------------------------------------------
  const handleReloadPreviousGalleryPhotos = async () => {
    setIsReloadingGallery(true);
    try {
      await reloadAndRestoreAllPreviousPhotos(DEFAULT_GALLERY_PHOTOS);
      const reloaded = await loadPermanentGalleryPhotos(DEFAULT_GALLERY_PHOTOS);
      setPhotos(reloaded);
      setSelectedCategory('All');
      setSearchQuery('');
      showToast(
        lang === 'hi'
          ? `सफलतापूर्वक ${reloaded.length} गैलरी फोटो पुनः लोड किए गए!`
          : `Successfully reloaded ${reloaded.length} gallery photos from permanent storage!`
      );
    } catch (err) {
      console.error('Failed to reload gallery photos:', err);
      showToast(lang === 'hi' ? 'गैलरी पुनः लोड करने में त्रुटि' : 'Failed to reload gallery photos');
    } finally {
      setIsReloadingGallery(false);
    }
  };

  const handleResetToDefaults = async () => {
    try {
      const saved = await savePermanentGalleryPhotos(DEFAULT_GALLERY_PHOTOS);
      setPhotos(saved);
      setIsResetConfirmOpen(false);
      showToast(
        lang === 'hi'
          ? 'गैलरी मूल डिफ़ॉल्ट पर पुनर्स्थापित कर दी गई!'
          : 'Gallery reset to official defaults!'
      );
    } catch (err) {
      console.error('Failed to reset gallery:', err);
    }
  };

  // Active Lightbox Photo
  const activeLightboxPhoto =
    lightboxIndex !== null && lightboxPhotoList[lightboxIndex]
      ? lightboxPhotoList[lightboxIndex]
      : null;

  return (
    <section id="gallery" className="py-16 sm:py-24 bg-[#FAF7F2] border-t-2 border-[#143628]/10 relative">
      {/* Toast Notification */}
      {toastMessage && (
        <div className="fixed bottom-6 right-6 z-50 bg-[#143628] text-[#FAF7F2] px-4 py-3 rounded-xl shadow-2xl border-2 border-[#D99B26] flex items-center gap-3 animate-in fade-in slide-in-from-bottom-4">
          <CheckCircle className="w-5 h-5 text-[#D99B26] shrink-0" />
          <span className="text-xs sm:text-sm font-semibold">{toastMessage}</span>
          <button
            type="button"
            onClick={() => setToastMessage(null)}
            className="ml-2 text-white/70 hover:text-white"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      )}

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-10">
        {/* Section Header */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 border-b border-[#DCD3C2] pb-6">
          <div className="space-y-2 max-w-3xl">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#143628]/10 text-[#143628] text-xs font-mono-code font-bold">
              <Camera className="w-3.5 h-3.5 text-[#D99B26]" />
              <span>{lang === 'hi' ? sectionMeta.badgeHi : sectionMeta.badgeEn}</span>
            </div>
            <h2 className="font-serif-editorial text-3xl sm:text-4xl lg:text-5xl font-bold text-[#143628] tracking-tight">
              {lang === 'hi' ? sectionMeta.titleHi : sectionMeta.titleEn}
            </h2>
            <p className="text-sm sm:text-base text-[#4A5550] leading-relaxed">
              {lang === 'hi' ? sectionMeta.descHi : sectionMeta.descEn}
            </p>
          </div>

          {/* Top Actions: View Toggle, Reload, Edit Meta, Add Photo */}
          <div className="flex flex-wrap items-center gap-2.5 shrink-0">
            {/* View Mode Toggle (Album View vs All Photos Grid) */}
            <div className="inline-flex items-center p-1 rounded-xl bg-[#F3EDE2] border border-[#DCD3C2] text-xs font-semibold">
              <button
                type="button"
                onClick={() => setViewMode('album')}
                className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg transition-all cursor-pointer ${
                  viewMode === 'album'
                    ? 'bg-[#143628] text-[#FAF7F2] shadow-xs'
                    : 'text-[#4A5550] hover:text-[#143628]'
                }`}
                title="1 Photo per Section (Click to view all inside)"
              >
                <Layers className="w-3.5 h-3.5 text-[#D99B26]" />
                <span>{lang === 'hi' ? 'सेक्शन एल्बम' : 'Section Albums'}</span>
              </button>
              <button
                type="button"
                onClick={() => setViewMode('grid')}
                className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg transition-all cursor-pointer ${
                  viewMode === 'grid'
                    ? 'bg-[#143628] text-[#FAF7F2] shadow-xs'
                    : 'text-[#4A5550] hover:text-[#143628]'
                }`}
                title="All individual photos grid"
              >
                <Grid className="w-3.5 h-3.5 text-[#D99B26]" />
                <span>{lang === 'hi' ? 'सभी फोटो व वीडियो' : 'All Media'}</span>
              </button>
            </div>

            {isAdmin && (
              <>
                {/* Reload / Deep Restore Button */}
                <button
                  type="button"
                  onClick={handleReloadPreviousGalleryPhotos}
                  disabled={isReloadingGallery}
                  className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg border border-[#143628] bg-white text-[#143628] text-xs font-semibold hover:bg-[#F3EDE2] transition-colors shadow-xs cursor-pointer disabled:opacity-60"
                  title={lang === 'hi' ? 'सभी अपलोड किए गए फोटो व वीडियो पुनः लोड करें' : 'Deep Restore all gallery media'}
                >
                  <RotateCcw className={`w-3.5 h-3.5 text-[#1B6B45] ${isReloadingGallery ? 'animate-spin' : ''}`} />
                  <span>{lang === 'hi' ? 'पुनः लोड' : 'Restore'}</span>
                </button>

                {/* Edit Section Details */}
                <button
                  type="button"
                  onClick={handleOpenEditSection}
                  className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg border border-[#DCD3C2] bg-white text-[#143628] text-xs font-semibold hover:bg-[#F3EDE2] transition-colors shadow-xs cursor-pointer"
                  title={lang === 'hi' ? 'वीथिका विवरण व शीर्षक बदलें' : 'Edit Section Title & Info'}
                >
                  <Edit2 className="w-3.5 h-3.5 text-[#C85A32]" />
                  <span>{lang === 'hi' ? 'विवरण' : 'Edit Info'}</span>
                </button>

                {/* Add / Upload Photo or Video */}
                <button
                  type="button"
                  onClick={() => handleOpenAddPhotoForSection()}
                  className="inline-flex items-center gap-2 px-3.5 py-2 rounded-lg bg-[#143628] text-[#FAF7F2] text-xs sm:text-sm font-semibold hover:bg-[#1E4D39] transition-all shadow-sm cursor-pointer group"
                >
                  <Plus className="w-4 h-4 text-[#D99B26] transition-transform group-hover:rotate-90" />
                  <span>{lang === 'hi' ? 'फोटो / वीडियो जोड़ें' : 'Add Photo / Video'}</span>
                </button>

                {/* Reset to Defaults Option */}
                <button
                  type="button"
                  onClick={() => setIsResetConfirmOpen(true)}
                  className="p-2 rounded-lg border border-[#DCD3C2] bg-white hover:bg-[#F3EDE2] text-[#4A5550] hover:text-[#143628] transition-colors cursor-pointer"
                  title={lang === 'hi' ? 'मूल डिफ़ॉल्ट फोटो पर पुनर्स्थापित करें' : 'Reset to original default photos'}
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                </button>
              </>
            )}
          </div>
        </div>

        {/* Filters & Search Toolbar */}
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          {/* Category Tabs */}
          <div className="flex items-center gap-1.5 overflow-x-auto pb-2 scrollbar-none">
            <button
              type="button"
              onClick={() => setSelectedCategory('All')}
              className={`px-3 py-2 rounded-lg text-xs font-semibold whitespace-nowrap transition-all flex items-center gap-1.5 cursor-pointer ${
                selectedCategory === 'All'
                  ? 'bg-[#143628] text-[#FAF7F2] shadow-sm'
                  : 'bg-[#F3EDE2] text-[#4A5550] hover:bg-[#EAE1D1] hover:text-[#143628]'
              }`}
            >
              <ImageIcon className={`w-3.5 h-3.5 ${selectedCategory === 'All' ? 'text-[#D99B26]' : 'text-[#C85A32]'}`} />
              <span>{lang === 'hi' ? 'सभी सेक्शन' : 'All Sections'}</span>
              <span
                className={`ml-1 px-1.5 py-0.2 rounded-full text-[10px] font-mono-code ${
                  selectedCategory === 'All' ? 'bg-white/20 text-white' : 'bg-[#DCD3C2]/60 text-[#143628]'
                }`}
              >
                {viewMode === 'album' ? sectionAlbums.length : photos.length}
              </span>
            </button>

            {sectionAlbums.map((album) => {
              const Icon = album.icon || Folder;
              const isSelected = selectedCategory === album.id;
              const count = album.photos.length;

              return (
                <button
                  key={album.id}
                  type="button"
                  onClick={() => setSelectedCategory(album.id)}
                  className={`px-3 py-2 rounded-lg text-xs font-semibold whitespace-nowrap transition-all flex items-center gap-1.5 cursor-pointer ${
                    isSelected
                      ? 'bg-[#143628] text-[#FAF7F2] shadow-sm'
                      : 'bg-[#F3EDE2] text-[#4A5550] hover:bg-[#EAE1D1] hover:text-[#143628]'
                  }`}
                >
                  <Icon className={`w-3.5 h-3.5 ${isSelected ? 'text-[#D99B26]' : 'text-[#C85A32]'}`} />
                  <span>{lang === 'hi' ? album.labelHi : album.labelEn}</span>
                  <span
                    className={`ml-1 px-1.5 py-0.2 rounded-full text-[10px] font-mono-code ${
                      isSelected ? 'bg-white/20 text-white' : 'bg-[#DCD3C2]/60 text-[#143628]'
                    }`}
                  >
                    {count}
                  </span>
                </button>
              );
            })}
          </div>

          {/* Search Box */}
          <div className="relative w-full lg:w-72 shrink-0">
            <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-[#4A5550]" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder={lang === 'hi' ? 'सेक्शन या फोटो खोजें...' : 'Search sections or photos...'}
              className="w-full pl-9 pr-3 py-2 text-xs rounded-lg bg-white border border-[#DCD3C2] text-[#1A211E] placeholder-[#4A5550]/60 focus:outline-none focus:ring-1 focus:ring-[#143628]"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => setSearchQuery('')}
                className="absolute right-2.5 top-1/2 -translate-y-1/2 text-[#4A5550] hover:text-[#143628]"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            )}
          </div>
        </div>

        {/* ======================================================== */}
        {/* VIEW 1: ALBUM VIEW (PRIMARY: 1 PHOTO PER SECTION CARD) */}
        {/* "ek section me ek photo rhega aur uske ander aur photos honge" */}
        {/* ======================================================== */}
        {viewMode === 'album' && (
          <div>
            {filteredAlbums.length === 0 ? (
              <div className="p-12 text-center bg-[#F3EDE2] rounded-2xl border border-[#DCD3C2]">
                <FolderOpen className="w-12 h-12 mx-auto text-[#4A5550]/50 mb-3" />
                <h3 className="font-serif-editorial text-lg font-bold text-[#143628]">
                  {lang === 'hi' ? 'कोई सेक्शन नहीं मिला' : 'No Sections Found'}
                </h3>
                <p className="text-xs text-[#4A5550] mt-1">
                  {lang === 'hi'
                    ? 'कृपया खोज शब्द बदलें या सभी सेक्शन रीसेट करें।'
                    : 'Try clearing the search query or resetting filters.'}
                </p>
                <div className="mt-4 flex items-center justify-center gap-3">
                  <button
                    type="button"
                    onClick={() => {
                      setSelectedCategory('All');
                      setSearchQuery('');
                    }}
                    className="px-4 py-2 rounded-lg bg-[#143628] text-white text-xs font-semibold cursor-pointer"
                  >
                    {lang === 'hi' ? 'सभी सेक्शन देखें' : 'View All Sections'}
                  </button>
                  {isAdmin && (
                    <button
                      type="button"
                      onClick={() => handleOpenAddPhotoForSection()}
                      className="px-4 py-2 rounded-lg border border-[#143628] text-[#143628] text-xs font-semibold hover:bg-white cursor-pointer"
                    >
                      {lang === 'hi' ? 'नया सेक्शन / फोटो जोड़ें' : 'Add New Section'}
                    </button>
                  )}
                </div>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
                {filteredAlbums.map((album) => {
                  const Icon = album.icon || Folder;
                  const cover = album.coverPhoto;
                  const photoCount = album.photos.length;
                  const videoCount = album.photos.filter((item) => isVideoItem(item)).length;
                  const coverIsVideo = isVideoItem(cover);
                  const coverThumb = coverIsVideo ? getVideoThumbnail(cover) : cover.url;
                  const coverIsDirectVideo = coverIsVideo && !coverThumb;

                  return (
                    <div
                      key={album.id}
                      onClick={() => setActiveAlbumId(album.id)}
                      className="group relative bg-white rounded-2xl border border-[#DCD3C2] shadow-sm hover:shadow-2xl transition-all duration-300 flex flex-col cursor-pointer transform hover:-translate-y-1 overflow-hidden"
                    >
                      {/* Photo Album Stack Layer Aesthetic (Indicating an album with multiple items tucked behind) */}
                      <div className="absolute top-0 right-0 left-0 h-2 bg-[#DCD3C2]/40 rounded-t-2xl -mt-1 mx-3" />

                      {/* Cover Media Container (Single Cover visible on front!) */}
                      <div className="relative h-64 sm:h-72 overflow-hidden bg-black/10">
                        {coverIsDirectVideo ? (
                          <video
                            src={cover.url}
                            muted
                            playsInline
                            preload="metadata"
                            className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
                          />
                        ) : (
                          <img
                            src={coverThumb || cover.url}
                            alt={lang === 'hi' ? album.labelHi : album.labelEn}
                            loading="lazy"
                            onError={(e) => {
                              (e.currentTarget as HTMLImageElement).src =
                                'https://images.unsplash.com/photo-1546410531-bb4caa6b424d?auto=format&fit=crop&w=1200&q=80';
                            }}
                            className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
                          />
                        )}

                        {coverIsVideo && (
                          <div className="absolute inset-0 flex items-center justify-center z-10 pointer-events-none">
                            <div className="w-14 h-14 rounded-full bg-[#D99B26]/90 text-[#0F291E] flex items-center justify-center shadow-xl border-2 border-white/80">
                              <Play className="w-6 h-6 fill-current ml-0.5" />
                            </div>
                          </div>
                        )}

                        {/* Gradient Scrim */}
                        <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/25 to-black/30 group-hover:from-black/90 transition-opacity" />

                        {/* Top Badges */}
                        <div className="absolute top-3 left-3 right-3 flex items-center justify-between gap-2 z-10">
                          {/* Section Category Badge with Icon */}
                          <div className="flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#0F291E]/90 border border-[#D99B26]/50 text-[#D99B26] font-mono-code text-[11px] font-bold shadow-sm backdrop-blur-xs">
                            <Icon className="w-3.5 h-3.5 text-[#D99B26]" />
                            <span>{lang === 'hi' ? album.labelHi : album.labelEn}</span>
                          </div>

                          {/* Multi-Media Counter Pill */}
                          <div className="flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-white/95 text-[#143628] font-mono-code text-[11px] font-bold shadow-md backdrop-blur-xs">
                            <Layers className="w-3.5 h-3.5 text-[#C85A32]" />
                            <span>
                              {videoCount > 0
                                ? lang === 'hi'
                                  ? `${photoCount - videoCount} फोटो • ${videoCount} वीडियो`
                                  : `${photoCount - videoCount} Photos • ${videoCount} Video`
                                : `${photoCount} ${lang === 'hi' ? 'छायाचित्र' : 'Photos'}`}
                            </span>
                          </div>
                        </div>

                        {/* Quick Action Buttons on Hover (Admin Only) */}
                        {isAdmin && (
                          <div
                            className="absolute top-12 right-3 flex flex-col gap-1.5 z-10 opacity-0 group-hover:opacity-100 transition-opacity"
                            onClick={(e) => e.stopPropagation()}
                          >
                            <button
                              type="button"
                              onClick={() => handleOpenAddPhotoForSection(album.id)}
                              className="p-2 rounded-lg bg-[#143628]/90 hover:bg-[#1E4D39] text-[#FAF7F2] border border-[#D99B26]/40 shadow-md transition-all cursor-pointer"
                              title={lang === 'hi' ? 'इस सेक्शन में फोटो या वीडियो जोड़ें' : 'Add photo or video to this section'}
                            >
                              <Plus className="w-3.5 h-3.5 text-[#D99B26]" />
                            </button>
                          </div>
                        )}

                        {/* Bottom Overlay on Cover Media */}
                        <div className="absolute bottom-3 left-3 right-3 z-10 text-white space-y-1">
                          <span className="text-[10px] font-mono-code uppercase tracking-wider text-[#D99B26] font-semibold flex items-center gap-1">
                            <Star className="w-3 h-3 fill-[#D99B26]" />
                            {coverIsVideo
                              ? lang === 'hi'
                                ? 'मुख्य कवर वीडियो'
                                : 'Section Cover Video'
                              : lang === 'hi'
                              ? 'मुख्य कवर फोटो'
                              : 'Section Cover Photo'}
                          </span>
                          <h3 className="font-serif-editorial text-lg sm:text-xl font-bold leading-snug text-[#FAF7F2] group-hover:text-[#D99B26] transition-colors drop-shadow-sm">
                            {lang === 'hi' ? cover.titleHi || album.labelHi : cover.titleEn || album.labelEn}
                          </h3>
                        </div>
                      </div>

                      {/* Card Content & Album Details */}
                      <div className="p-5 flex-1 flex flex-col justify-between bg-white space-y-4">
                        <div className="space-y-2">
                          <p className="text-xs text-[#4A5550] leading-relaxed line-clamp-2">
                            {lang === 'hi' ? album.descHi : album.descEn}
                          </p>

                          {/* Quick Mini Thumbnails Preview of photos & videos inside */}
                          {photoCount > 1 && (
                            <div className="pt-1 flex items-center gap-1.5">
                              {album.photos.slice(0, 4).map((p) => {
                                const thumbIsVideo = isVideoItem(p);
                                const thumbUrl = thumbIsVideo ? getVideoThumbnail(p) : p.url;
                                return (
                                  <div
                                    key={p.id}
                                    className="relative w-10 h-10 rounded-md overflow-hidden border border-[#DCD3C2] bg-black/10 shrink-0"
                                  >
                                    {thumbIsVideo && !thumbUrl ? (
                                      <video
                                        src={p.url}
                                        muted
                                        playsInline
                                        preload="metadata"
                                        className="w-full h-full object-cover"
                                      />
                                    ) : (
                                      <img
                                        src={thumbUrl || p.url}
                                        alt={p.titleEn}
                                        className="w-full h-full object-cover"
                                      />
                                    )}
                                    {thumbIsVideo && (
                                      <span className="absolute inset-0 bg-black/35 flex items-center justify-center">
                                        <Play className="w-3.5 h-3.5 text-white fill-current" />
                                      </span>
                                    )}
                                  </div>
                                );
                              })}
                              {photoCount > 4 && (
                                <div className="w-10 h-10 rounded-md bg-[#F3EDE2] border border-[#DCD3C2] flex items-center justify-center font-mono-code text-[11px] font-bold text-[#143628]">
                                  +{photoCount - 4}
                                </div>
                              )}
                            </div>
                          )}
                        </div>

                        {/* Open Album Call to Action */}
                        <div className="pt-3 border-t border-[#DCD3C2]/50 flex items-center justify-between">
                          <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#143628] group-hover:text-[#C85A32] transition-colors">
                            <FolderOpen className="w-4 h-4 text-[#D99B26]" />
                            <span>
                              {lang === 'hi'
                                ? `एल्बम खोलें (${photoCount} आइटम)`
                                : `Open Album (${photoCount} Items)`}
                            </span>
                            <ArrowRight className="w-3.5 h-3.5 transition-transform group-hover:translate-x-1" />
                          </span>

                          {isAdmin && (
                            <button
                              type="button"
                              onClick={(e) => {
                                e.stopPropagation();
                                handleOpenAddPhotoForSection(album.id);
                              }}
                              className="p-1.5 rounded-md hover:bg-[#F3EDE2] text-[#143628] text-xs font-mono-code flex items-center gap-1 cursor-pointer"
                              title={lang === 'hi' ? 'इस सेक्शन में फोटो या वीडियो जोड़ें' : 'Add photo or video'}
                            >
                              <Plus className="w-3.5 h-3.5 text-[#C85A32]" />
                              <span className="text-[11px]">{lang === 'hi' ? 'जोड़ें' : 'Add'}</span>
                            </button>
                          )}
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        )}

        {/* ======================================================== */}
        {/* VIEW 2: FLAT ALL-PHOTOS GRID (OPTIONAL TOGGLE) */}
        {/* ======================================================== */}
        {viewMode === 'grid' && (
          <div>
            {filteredPhotos.length === 0 ? (
              <div className="p-12 text-center bg-[#F3EDE2] rounded-2xl border border-[#DCD3C2]">
                <ImageIcon className="w-12 h-12 mx-auto text-[#4A5550]/50 mb-3" />
                <h3 className="font-serif-editorial text-lg font-bold text-[#143628]">
                  {lang === 'hi' ? 'कोई छायाचित्र नहीं मिला' : 'No Photographs Found'}
                </h3>
                <p className="text-xs text-[#4A5550] mt-1">
                  {lang === 'hi'
                    ? 'कृपया भिन्न श्रेणी चुनें अथवा खोज शब्द बदलें।'
                    : 'Try clearing the search query or selecting a different category filter.'}
                </p>
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                {filteredPhotos.map((photo, index) => {
                  const isCover = !!photo.isCover;
                  const itemIsVideo = isVideoItem(photo);
                  const videoThumb = itemIsVideo ? getVideoThumbnail(photo) : photo.url;
                  const isDirectVideo = itemIsVideo && !videoThumb;

                  return (
                    <div
                      key={photo.id}
                      onClick={() => openLightbox(filteredPhotos, index)}
                      className={`group relative bg-white rounded-2xl overflow-hidden border border-[#DCD3C2] shadow-sm hover:shadow-xl transition-all duration-300 flex flex-col cursor-pointer ${
                        highlightPhotoId === photo.id
                          ? 'ring-4 ring-[#D99B26] ring-offset-2 scale-[1.01]'
                          : ''
                      }`}
                    >
                      {/* Media Container */}
                      <div className="relative h-60 sm:h-64 overflow-hidden bg-black/10">
                        {isDirectVideo ? (
                          <video
                            src={photo.url}
                            muted
                            playsInline
                            preload="metadata"
                            className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
                          />
                        ) : (
                          <img
                            src={videoThumb || photo.url}
                            alt={lang === 'hi' ? photo.titleHi : photo.titleEn}
                            loading="lazy"
                            onError={(e) => {
                              (e.currentTarget as HTMLImageElement).src =
                                'https://images.unsplash.com/photo-1546410531-bb4caa6b424d?auto=format&fit=crop&w=1200&q=80';
                            }}
                            className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
                          />
                        )}

                        {itemIsVideo && (
                          <div className="absolute inset-0 flex items-center justify-center z-10 pointer-events-none">
                            <div className="w-12 h-12 rounded-full bg-[#D99B26]/95 text-[#0F291E] flex items-center justify-center shadow-lg border-2 border-white/80 group-hover:scale-110 transition-transform">
                              <Play className="w-5 h-5 fill-current ml-0.5" />
                            </div>
                          </div>
                        )}

                        {/* Gradient Overlay */}
                        <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent opacity-80 group-hover:opacity-95 transition-opacity" />

                        {/* Top Badges & Actions */}
                        <div className="absolute top-3 left-3 right-3 flex items-center justify-between gap-2 z-10">
                          <div className="flex items-center gap-1.5 flex-wrap">
                            <span className="px-2.5 py-1 rounded-sm bg-[#0F291E]/90 border border-[#D99B26]/40 text-[#D99B26] font-mono-code text-[11px] font-bold shadow-sm backdrop-blur-xs">
                              {lang === 'hi'
                                ? photo.categoryHi || photo.category
                                : photo.categoryEn || photo.category}
                            </span>
                            {itemIsVideo && (
                              <span className="px-2 py-0.5 rounded-sm bg-[#C85A32] text-white font-mono-code text-[10px] font-bold shadow-sm flex items-center gap-1">
                                <Video className="w-3 h-3" />
                                <span>{photo.duration ? `VIDEO • ${photo.duration}` : 'VIDEO'}</span>
                              </span>
                            )}
                            {isCover && (
                              <span className="px-2 py-0.5 rounded-sm bg-[#D99B26] text-[#0F291E] font-mono-code text-[10px] font-bold shadow-sm flex items-center gap-1">
                                <Star className="w-3 h-3 fill-[#0F291E]" />
                                {lang === 'hi' ? 'कवर फोटो' : 'Cover'}
                              </span>
                            )}
                          </div>

                          <div className="flex items-center gap-1.5" onClick={(e) => e.stopPropagation()}>
                            {isAdmin && (
                              <>
                                <button
                                  type="button"
                                  onClick={(e) => handleOpenEditPhoto(photo, e)}
                                  className="p-1.5 rounded-md bg-[#143628]/90 hover:bg-[#1E4D39] text-[#FAF7F2] border border-[#D99B26]/40 transition-colors shadow-sm cursor-pointer"
                                  title={lang === 'hi' ? 'संपादित करें' : 'Edit'}
                                >
                                  <Edit2 className="w-3.5 h-3.5 text-[#D99B26]" />
                                </button>
                                {deleteConfirmPhotoId === photo.id ? (
                                  <div className="flex items-center gap-1 bg-red-950/95 border border-red-400 rounded-md px-1.5 py-0.5 shadow-sm">
                                    <button
                                      type="button"
                                      onClick={(e) => handleDeletePhoto(photo.id, e)}
                                      className="px-1.5 py-0.5 rounded bg-red-600 hover:bg-red-700 text-white text-[10px] font-bold cursor-pointer"
                                    >
                                      {lang === 'hi' ? 'हाँ' : 'Yes'}
                                    </button>
                                    <button
                                      type="button"
                                      onClick={(e) => {
                                        e.stopPropagation();
                                        setDeleteConfirmPhotoId(null);
                                      }}
                                      className="px-1.5 py-0.5 rounded bg-white/20 hover:bg-white/30 text-white text-[10px] font-semibold cursor-pointer"
                                    >
                                      {lang === 'hi' ? 'नहीं' : 'No'}
                                    </button>
                                  </div>
                                ) : (
                                  <button
                                    type="button"
                                    onClick={(e) => {
                                      e.stopPropagation();
                                      setDeleteConfirmPhotoId(photo.id);
                                    }}
                                    className="p-1.5 rounded-md bg-red-600/90 hover:bg-red-700 text-white transition-colors shadow-sm cursor-pointer"
                                    title={lang === 'hi' ? 'हटाएं' : 'Delete'}
                                  >
                                    <Trash2 className="w-3.5 h-3.5" />
                                  </button>
                                )}
                              </>
                            )}
                            <button
                              type="button"
                              onClick={() => openLightbox(filteredPhotos, index)}
                              className="p-1.5 rounded-md bg-black/60 text-white group-hover:bg-[#143628] transition-colors cursor-pointer"
                              title={lang === 'hi' ? 'बड़ा करके देखें' : 'Enlarge'}
                            >
                              <Maximize2 className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        </div>

                        {/* Title inside Image */}
                        <div className="absolute bottom-3 left-3 right-3 z-10 text-white space-y-1">
                          <div className="flex items-center gap-2 text-[10px] font-mono-code text-[#FAF7F2]/80">
                            <span className="flex items-center gap-1">
                              <MapPin className="w-3 h-3 text-[#D99B26]" />
                              {photo.location}
                            </span>
                            <span>•</span>
                            <span className="flex items-center gap-1">
                              <Calendar className="w-3 h-3 text-[#D99B26]" />
                              {photo.date}
                            </span>
                          </div>
                          <h3 className="font-serif-editorial text-lg font-bold text-[#FAF7F2] group-hover:text-[#D99B26] transition-colors">
                            {lang === 'hi' ? photo.titleHi : photo.titleEn}
                          </h3>
                        </div>
                      </div>

                      {/* Description Footer */}
                      <div className="p-4 bg-white flex-1 flex flex-col justify-between border-t border-[#DCD3C2]/50">
                        <p className="text-xs text-[#4A5550] leading-relaxed line-clamp-2">
                          {lang === 'hi' ? photo.captionHi : photo.captionEn}
                        </p>
                        <div className="mt-3 pt-2 border-t border-[#DCD3C2]/40 flex items-center justify-between text-[11px] font-mono-code">
                          {isAdmin ? (
                            <button
                              type="button"
                              onClick={(e) => handleSetCoverPhoto(photo, e)}
                              className={`flex items-center gap-1 font-semibold cursor-pointer ${
                                isCover
                                  ? 'text-[#1B6B45]'
                                  : 'text-[#4A5550] hover:text-[#C85A32]'
                              }`}
                            >
                              <Star className={`w-3 h-3 ${isCover ? 'fill-[#1B6B45]' : ''}`} />
                              <span>
                                {isCover
                                  ? lang === 'hi'
                                    ? 'वर्तमान कवर'
                                    : 'Cover Photo'
                                  : lang === 'hi'
                                  ? 'कवर बनाएं'
                                  : 'Make Cover'}
                              </span>
                            </button>
                          ) : isCover ? (
                            <span className="flex items-center gap-1 font-semibold text-[#1B6B45]">
                              <Star className="w-3 h-3 fill-[#1B6B45]" />
                              <span>{lang === 'hi' ? 'वर्तमान कवर' : 'Cover Photo'}</span>
                            </span>
                          ) : (
                            <span className="text-[#4A5550]/75">{photo.date}</span>
                          )}
                          <span className="text-[#4A5550]/70 uppercase">
                            {photo.category}
                          </span>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        )}

        {/* Gallery Stats Ribbon */}
        <div className="p-6 rounded-2xl bg-[#F3EDE2] border border-[#DCD3C2] flex flex-col md:flex-row items-center justify-between gap-6 text-center md:text-left">
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 rounded-xl bg-[#143628] text-[#D99B26] flex items-center justify-center font-bold text-xl shrink-0">
              <Camera className="w-6 h-6" />
            </div>
            <div>
              <h4 className="font-serif-editorial text-base font-bold text-[#143628]">
                {lang === 'hi'
                  ? 'सतपुड़ा आवासीय परिसर की दृश्य धरोहर'
                  : 'Documenting Satpura Residential Excellence'}
              </h4>
              <p className="text-xs text-[#4A5550] mt-0.5">
                {lang === 'hi'
                  ? 'प्रत्येक सेक्शन में एक मुख्य फोटो और अंदर संपूर्ण बहु-छायाचित्र संग्रह। नए फोटो कभी भी जोड़े जा सकते हैं।'
                  : '1 primary cover photo per section with rich multiple images inside each album.'}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-6 text-xs font-mono-code">
            <div>
              <span className="block text-lg font-bold text-[#143628]">{sectionAlbums.length}</span>
              <span className="text-[#4A5550]">{lang === 'hi' ? 'कुल सेक्शन' : 'Total Sections'}</span>
            </div>
            <div className="h-8 w-px bg-[#DCD3C2]" />
            <div>
              <span className="block text-lg font-bold text-[#1B6B45]">{photos.length}</span>
              <span className="text-[#4A5550]">{lang === 'hi' ? 'कुल छायाचित्र' : 'Total Photos'}</span>
            </div>
            <div className="h-8 w-px bg-[#DCD3C2]" />
            <div>
              <span className="block text-lg font-bold text-[#C85A32]">18.5 Ac</span>
              <span className="text-[#4A5550]">{lang === 'hi' ? 'हरित परिसर' : 'Eco Campus'}</span>
            </div>
          </div>
        </div>
      </div>

      {/* ======================================================== */}
      {/* SECTION ALBUM VIEWER MODAL ("aur uske ander aur photos honge") */}
      {/* ======================================================== */}
      {activeAlbum && (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/85 backdrop-blur-md p-2 sm:p-6 animate-in fade-in duration-200"
          onClick={() => setActiveAlbumId(null)}
        >
          <div
            className="relative max-w-6xl w-full bg-[#FAF7F2] rounded-2xl overflow-hidden shadow-2xl border-2 border-[#D99B26]/40 flex flex-col max-h-[94vh]"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Album Modal Header */}
            <div className="p-4 sm:p-6 bg-[#0F291E] text-[#FAF7F2] border-b border-[#1E4D39] flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div className="space-y-1">
                <div className="flex items-center gap-2">
                  <span className="px-2.5 py-1 rounded-sm bg-[#143628] text-[#D99B26] font-mono-code text-[11px] font-bold border border-[#D99B26]/30 flex items-center gap-1.5">
                    <FolderOpen className="w-3.5 h-3.5" />
                    <span>{lang === 'hi' ? activeAlbum.labelHi : activeAlbum.labelEn}</span>
                  </span>
                  <span className="px-2 py-0.5 rounded-full bg-white/10 text-white font-mono-code text-[10px]">
                    {activeAlbum.photos.length} {lang === 'hi' ? 'फोटो / वीडियो उपलब्ध' : 'Photos & Videos Inside'}
                  </span>
                </div>
                <h3 className="font-serif-editorial text-xl sm:text-2xl font-bold text-white">
                  {lang === 'hi' ? activeAlbum.labelHi : activeAlbum.labelEn}
                </h3>
                <p className="text-xs text-[#FAF7F2]/80 leading-relaxed max-w-2xl">
                  {lang === 'hi' ? activeAlbum.descHi : activeAlbum.descEn}
                </p>
              </div>

              {/* Album Header Actions */}
              <div className="flex items-center gap-2 shrink-0">
                {isAdmin && (
                  <button
                    type="button"
                    onClick={() => handleOpenAddPhotoForSection(activeAlbum.id)}
                    className="px-3.5 py-2 rounded-lg bg-[#D99B26] hover:bg-[#c4881d] text-[#0F291E] font-bold text-xs sm:text-sm flex items-center gap-1.5 shadow-md cursor-pointer transition-colors"
                  >
                    <Plus className="w-4 h-4 text-[#0F291E]" />
                    <span>{lang === 'hi' ? 'फोटो / वीडियो जोड़ें' : 'Add Photo / Video'}</span>
                  </button>
                )}

                <button
                  type="button"
                  onClick={() => setActiveAlbumId(null)}
                  className="p-2 rounded-lg bg-white/10 hover:bg-white/20 text-white transition-colors cursor-pointer"
                  title="Close Album"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
            </div>

            {/* Album Media Grid ("aur uske ander aur photos/videos honge") */}
            <div className="p-4 sm:p-6 overflow-y-auto max-h-[75vh] space-y-6">
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                {activeAlbum.photos.map((photo, index) => {
                  const isCurrentCover =
                    photo.id === activeAlbum.coverPhoto.id || photo.isCover;
                  const itemIsVideo = isVideoItem(photo);
                  const videoThumb = itemIsVideo ? getVideoThumbnail(photo) : photo.url;
                  const isDirectVideo = itemIsVideo && !videoThumb;

                  return (
                    <div
                      key={photo.id}
                      onClick={() => openLightbox(activeAlbum.photos, index)}
                      className={`group bg-white rounded-xl border border-[#DCD3C2] overflow-hidden shadow-xs hover:shadow-xl transition-all duration-300 flex flex-col cursor-pointer ${
                        isCurrentCover ? 'ring-2 ring-[#D99B26]' : ''
                      }`}
                    >
                      {/* Thumbnail Container */}
                      <div className="relative h-48 sm:h-52 overflow-hidden bg-black/10">
                        {isDirectVideo ? (
                          <video
                            src={photo.url}
                            muted
                            playsInline
                            preload="metadata"
                            className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                          />
                        ) : (
                          <img
                            src={videoThumb || photo.url}
                            alt={lang === 'hi' ? photo.titleHi : photo.titleEn}
                            className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                            onError={(e) => {
                              (e.currentTarget as HTMLImageElement).src =
                                'https://images.unsplash.com/photo-1546410531-bb4caa6b424d?auto=format&fit=crop&w=1200&q=80';
                            }}
                          />
                        )}

                        {itemIsVideo && (
                          <div className="absolute inset-0 flex items-center justify-center z-10 pointer-events-none">
                            <div className="w-12 h-12 rounded-full bg-[#D99B26]/95 text-[#0F291E] flex items-center justify-center shadow-lg border-2 border-white/80 group-hover:scale-110 transition-transform">
                              <Play className="w-5 h-5 fill-current ml-0.5" />
                            </div>
                          </div>
                        )}

                        {/* Scrim Overlay */}
                        <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-transparent to-black/30 opacity-70 group-hover:opacity-90 transition-opacity" />

                        {/* Top Badges */}
                        <div className="absolute top-2.5 left-2.5 right-2.5 flex items-center justify-between gap-1 z-10">
                          <div className="flex items-center gap-1 flex-wrap">
                            {isCurrentCover ? (
                              <span className="px-2 py-0.5 rounded-sm bg-[#D99B26] text-[#0F291E] font-mono-code text-[10px] font-bold shadow-sm flex items-center gap-1">
                                <Star className="w-3 h-3 fill-[#0F291E]" />
                                {lang === 'hi' ? '★ मुख्य कवर' : '★ Cover'}
                              </span>
                            ) : (
                              <span className="text-[10px] text-white/80 font-mono-code px-2 py-0.5 bg-black/50 rounded-sm">
                                #{index + 1}
                              </span>
                            )}
                            {itemIsVideo && (
                              <span className="px-2 py-0.5 rounded-sm bg-[#C85A32] text-white font-mono-code text-[10px] font-bold shadow-sm flex items-center gap-1">
                                <Video className="w-3 h-3" />
                                <span>{photo.duration || 'VIDEO'}</span>
                              </span>
                            )}
                          </div>

                          {/* Quick Photo Actions (Admin Only) */}
                          {isAdmin && (
                            <div className="flex items-center gap-1" onClick={(e) => e.stopPropagation()}>
                              <button
                                type="button"
                                onClick={(e) => handleSetCoverPhoto(photo, e)}
                                className={`p-1.5 rounded-md transition-colors shadow-xs cursor-pointer ${
                                  isCurrentCover
                                    ? 'bg-[#D99B26] text-[#0F291E]'
                                    : 'bg-black/60 hover:bg-[#D99B26] text-white hover:text-[#0F291E]'
                                }`}
                                title={
                                  isCurrentCover
                                    ? lang === 'hi'
                                      ? 'वर्तमान में यह मुख्य कवर फोटो है'
                                      : 'Currently Section Cover Photo'
                                    : lang === 'hi'
                                    ? 'इसे मुख्य कवर फोटो बनाएं'
                                    : 'Set as Section Cover Photo'
                                }
                              >
                                <Star className={`w-3.5 h-3.5 ${isCurrentCover ? 'fill-current' : ''}`} />
                              </button>
                              <button
                                type="button"
                                onClick={(e) => handleOpenEditPhoto(photo, e)}
                                className="p-1.5 rounded-md bg-[#143628]/90 hover:bg-[#1E4D39] text-[#FAF7F2] transition-colors shadow-xs cursor-pointer"
                                title={lang === 'hi' ? 'संपादित करें' : 'Edit Photo'}
                              >
                                <Edit2 className="w-3.5 h-3.5 text-[#D99B26]" />
                              </button>
                              {deleteConfirmPhotoId === photo.id ? (
                                <div className="flex items-center gap-1 bg-red-950/95 border border-red-400 rounded-md px-1.5 py-0.5 shadow-xs">
                                  <button
                                    type="button"
                                    onClick={(e) => handleDeletePhoto(photo.id, e)}
                                    className="px-1.5 py-0.5 rounded bg-red-600 hover:bg-red-700 text-white text-[10px] font-bold cursor-pointer"
                                  >
                                    {lang === 'hi' ? 'हाँ' : 'Yes'}
                                  </button>
                                  <button
                                    type="button"
                                    onClick={(e) => {
                                      e.stopPropagation();
                                      setDeleteConfirmPhotoId(null);
                                    }}
                                    className="px-1.5 py-0.5 rounded bg-white/20 hover:bg-white/30 text-white text-[10px] font-semibold cursor-pointer"
                                  >
                                    {lang === 'hi' ? 'नहीं' : 'No'}
                                  </button>
                                </div>
                              ) : (
                                <button
                                  type="button"
                                  onClick={(e) => {
                                    e.stopPropagation();
                                    setDeleteConfirmPhotoId(photo.id);
                                  }}
                                  className="p-1.5 rounded-md bg-red-600/80 hover:bg-red-700 text-white transition-colors shadow-xs cursor-pointer"
                                  title={lang === 'hi' ? 'हटाएं' : 'Delete Photo'}
                                >
                                  <Trash2 className="w-3.5 h-3.5" />
                                </button>
                              )}
                            </div>
                          )}
                        </div>

                        {/* Bottom Location & Date Badge */}
                        <div className="absolute bottom-2 left-2 right-2 text-white text-[10px] font-mono-code flex items-center justify-between">
                          <span className="flex items-center gap-1 truncate max-w-[65%]">
                            <MapPin className="w-3 h-3 text-[#D99B26] shrink-0" />
                            <span className="truncate">{photo.location}</span>
                          </span>
                          <span className="text-white/80 shrink-0">{photo.date}</span>
                        </div>
                      </div>

                      {/* Photo Info */}
                      <div className="p-3.5 flex-1 flex flex-col justify-between bg-white space-y-2">
                        <div className="space-y-1">
                          <h4 className="font-serif-editorial text-sm sm:text-base font-bold text-[#143628] leading-snug group-hover:text-[#C85A32] transition-colors">
                            {lang === 'hi' ? photo.titleHi : photo.titleEn}
                          </h4>
                          <p className="text-[11px] text-[#4A5550] leading-relaxed line-clamp-2">
                            {lang === 'hi' ? photo.captionHi : photo.captionEn}
                          </p>
                        </div>

                        {/* Set Cover Button or Indicator */}
                        <div className="pt-2 border-t border-[#DCD3C2]/40 flex items-center justify-between text-[11px] font-mono-code">
                          {isCurrentCover ? (
                            <span className="text-[#1B6B45] font-bold flex items-center gap-1">
                              <CheckCircle className="w-3 h-3" />
                              {lang === 'hi' ? 'सेक्शन का मुख्य फोटो' : 'Main Section Photo'}
                            </span>
                          ) : isAdmin ? (
                            <button
                              type="button"
                              onClick={(e) => handleSetCoverPhoto(photo, e)}
                              className="text-[#4A5550] hover:text-[#143628] font-semibold flex items-center gap-1 cursor-pointer"
                            >
                              <Star className="w-3 h-3 text-[#D99B26]" />
                              <span>{lang === 'hi' ? 'कवर फोटो बनाएं' : 'Make Section Cover'}</span>
                            </button>
                          ) : (
                            <span className="text-[#4A5550]/80">#{index + 1}</span>
                          )}

                          <button
                            type="button"
                            onClick={() => openLightbox(activeAlbum.photos, index)}
                            className="text-[#C85A32] hover:underline flex items-center gap-0.5 cursor-pointer"
                          >
                            <Maximize2 className="w-3 h-3" />
                            <span>{lang === 'hi' ? 'बड़ा देखें' : 'View'}</span>
                          </button>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Album Footer */}
            <div className="p-4 bg-[#F3EDE2] border-t border-[#DCD3C2] flex items-center justify-between text-xs text-[#4A5550]">
              <span className="font-mono-code">
                {lang === 'hi'
                  ? `इस सेक्शन में कुल ${activeAlbum.photos.length} छायाचित्र सुरक्षित हैं।`
                  : `Total ${activeAlbum.photos.length} photographs in this section album.`}
              </span>

              <button
                type="button"
                onClick={() => setActiveAlbumId(null)}
                className="px-4 py-1.5 rounded-lg border border-[#143628] bg-white text-[#143628] font-semibold hover:bg-[#FAF7F2] cursor-pointer"
              >
                {lang === 'hi' ? '← सभी सेक्शन पर वापस जाएं' : '← Back to All Sections'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ======================================================== */}
      {/* FULLSCREEN LIGHTBOX MODAL */}
      {/* ======================================================== */}
      {activeLightboxPhoto && (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/92 backdrop-blur-md p-2 sm:p-6 animate-in fade-in duration-200"
          onClick={() => setLightboxIndex(null)}
        >
          <div
            className="relative max-w-5xl w-full bg-[#0F291E] rounded-2xl overflow-hidden shadow-2xl border border-[#D99B26]/30 flex flex-col max-h-[92vh]"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Top Toolbar */}
            <div className="p-4 bg-[#0F291E] border-b border-[#1E4D39] flex items-center justify-between text-white">
              <div className="flex items-center gap-2.5">
                <span className="px-2.5 py-1 rounded-sm bg-[#143628] text-[#D99B26] font-mono-code text-[11px] font-bold border border-[#D99B26]/30">
                  {lang === 'hi'
                    ? activeLightboxPhoto.categoryHi || activeLightboxPhoto.category
                    : activeLightboxPhoto.categoryEn || activeLightboxPhoto.category}
                </span>
                <span className="text-xs font-mono-code text-[#FAF7F2]/70 hidden sm:inline">
                  {lightboxIndex! + 1} / {lightboxPhotoList.length}
                </span>
                {activeLightboxPhoto.isCover && (
                  <span className="px-2 py-0.5 rounded-sm bg-[#D99B26] text-[#0F291E] font-mono-code text-[10px] font-bold shadow-sm">
                    ★ {lang === 'hi' ? 'मुख्य कवर फोटो' : 'Section Cover Photo'}
                  </span>
                )}
              </div>

              <div className="flex items-center gap-2">
                {isAdmin && (
                  <>
                    {/* Make Cover Button from Lightbox */}
                    <button
                      type="button"
                      onClick={(e) => handleSetCoverPhoto(activeLightboxPhoto, e)}
                      className={`px-2.5 py-1.5 rounded-lg border text-xs font-semibold flex items-center gap-1.5 cursor-pointer ${
                        activeLightboxPhoto.isCover
                          ? 'bg-[#D99B26] text-[#0F291E] border-[#D99B26]'
                          : 'bg-[#143628] border-[#D99B26]/50 text-[#D99B26] hover:bg-[#1E4D39]'
                      }`}
                      title="Make this the section's primary cover photo"
                    >
                      <Star className={`w-3.5 h-3.5 ${activeLightboxPhoto.isCover ? 'fill-current' : ''}`} />
                      <span className="hidden sm:inline">
                        {activeLightboxPhoto.isCover
                          ? lang === 'hi'
                            ? 'कवर फोटो'
                            : 'Cover'
                          : lang === 'hi'
                          ? 'कवर बनाएं'
                          : 'Make Cover'}
                      </span>
                    </button>

                    {/* Edit Button */}
                    <button
                      type="button"
                      onClick={(e) => handleOpenEditPhoto(activeLightboxPhoto, e)}
                      className="px-2.5 py-1.5 rounded-lg bg-[#143628] border border-[#D99B26]/50 text-[#D99B26] hover:bg-[#1E4D39] text-xs font-semibold flex items-center gap-1.5 cursor-pointer"
                      title="Edit this photo"
                    >
                      <Edit2 className="w-3.5 h-3.5" />
                      <span className="hidden sm:inline">{lang === 'hi' ? 'संपादित करें' : 'Edit'}</span>
                    </button>

                    {/* Delete Button */}
                    {deleteConfirmPhotoId === activeLightboxPhoto.id ? (
                      <div className="flex items-center gap-1 bg-red-950 border border-red-400 rounded-lg px-2 py-1">
                        <span className="text-[11px] font-semibold text-red-100 hidden sm:inline">
                          {lang === 'hi' ? 'हटाएं?' : 'Delete?'}
                        </span>
                        <button
                          type="button"
                          onClick={(e) => handleDeletePhoto(activeLightboxPhoto.id, e)}
                          className="px-2 py-0.5 rounded bg-red-600 hover:bg-red-700 text-white text-xs font-bold cursor-pointer"
                        >
                          {lang === 'hi' ? 'हाँ' : 'Yes'}
                        </button>
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            setDeleteConfirmPhotoId(null);
                          }}
                          className="px-2 py-0.5 rounded bg-white/15 hover:bg-white/25 text-white text-xs font-semibold cursor-pointer"
                        >
                          {lang === 'hi' ? 'नहीं' : 'No'}
                        </button>
                      </div>
                    ) : (
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          setDeleteConfirmPhotoId(activeLightboxPhoto.id);
                        }}
                        className="p-1.5 rounded-lg bg-red-600/70 hover:bg-red-700 text-white transition-colors cursor-pointer"
                        title="Delete this photo"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    )}

                    <div className="h-5 w-px bg-white/20 mx-1" />
                  </>
                )}

                <button
                  type="button"
                  onClick={handlePrevLightbox}
                  className="p-2 rounded-lg bg-white/10 hover:bg-white/20 text-white transition-colors cursor-pointer"
                  title="Previous Photo (←)"
                >
                  <ChevronLeft className="w-5 h-5" />
                </button>
                <button
                  type="button"
                  onClick={handleNextLightbox}
                  className="p-2 rounded-lg bg-white/10 hover:bg-white/20 text-white transition-colors cursor-pointer"
                  title="Next Photo (→)"
                >
                  <ChevronRight className="w-5 h-5" />
                </button>
                <button
                  type="button"
                  onClick={() => setLightboxIndex(null)}
                  className="p-2 rounded-lg bg-white/10 hover:bg-white/20 text-white transition-colors cursor-pointer ml-1"
                  title="Close (Esc)"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
            </div>

            {/* Photo / Video Lightbox Display */}
            <div className="relative bg-black flex items-center justify-center overflow-hidden flex-1 min-h-[300px] max-h-[62vh]">
              {(() => {
                if (!isVideoItem(activeLightboxPhoto)) {
                  return (
                    <img
                      src={activeLightboxPhoto.url}
                      alt={lang === 'hi' ? activeLightboxPhoto.titleHi : activeLightboxPhoto.titleEn}
                      className="max-h-[62vh] max-w-full w-auto object-contain select-none"
                    />
                  );
                }
                const ytId = getYouTubeId(activeLightboxPhoto.url);
                if (ytId) {
                  return (
                    <iframe
                      key={activeLightboxPhoto.id}
                      src={`https://www.youtube.com/embed/${ytId}?autoplay=1&rel=0`}
                      title={activeLightboxPhoto.titleEn}
                      className="w-full h-[50vh] sm:h-[60vh] max-h-[62vh] border-0"
                      allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                      allowFullScreen
                    />
                  );
                }
                const vimeoId = getVimeoId(activeLightboxPhoto.url);
                if (vimeoId) {
                  return (
                    <iframe
                      key={activeLightboxPhoto.id}
                      src={`https://player.vimeo.com/video/${vimeoId}?autoplay=1`}
                      title={activeLightboxPhoto.titleEn}
                      className="w-full h-[50vh] sm:h-[60vh] max-h-[62vh] border-0"
                      allow="autoplay; fullscreen; picture-in-picture"
                      allowFullScreen
                    />
                  );
                }
                return (
                  <video
                    key={activeLightboxPhoto.id}
                    src={activeLightboxPhoto.url}
                    poster={activeLightboxPhoto.thumbnailUrl || undefined}
                    controls
                    autoPlay
                    playsInline
                    className="max-h-[62vh] max-w-full w-auto outline-none"
                  />
                );
              })()}

              {/* Prev/Next Overlay Buttons */}
              <button
                type="button"
                onClick={handlePrevLightbox}
                className="absolute left-3 top-1/2 -translate-y-1/2 p-2.5 rounded-full bg-black/60 hover:bg-black/80 text-white transition-all cursor-pointer hidden sm:block z-10"
                aria-label="Previous media"
              >
                <ChevronLeft className="w-6 h-6" />
              </button>
              <button
                type="button"
                onClick={handleNextLightbox}
                className="absolute right-3 top-1/2 -translate-y-1/2 p-2.5 rounded-full bg-black/60 hover:bg-black/80 text-white transition-all cursor-pointer hidden sm:block z-10"
                aria-label="Next media"
              >
                <ChevronRight className="w-6 h-6" />
              </button>
            </div>

            {/* Bottom Metadata & Caption Panel */}
            <div className="p-4 sm:p-5 bg-[#0F291E] border-t border-[#1E4D39] text-[#FAF7F2] space-y-2">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-1 text-xs font-mono-code text-[#D99B26]">
                <div className="flex items-center gap-3">
                  <span className="flex items-center gap-1 font-bold">
                    <MapPin className="w-3.5 h-3.5" />
                    {activeLightboxPhoto.location}
                  </span>
                  <span>•</span>
                  <span className="flex items-center gap-1 text-[#FAF7F2]/80">
                    <Calendar className="w-3.5 h-3.5" />
                    {activeLightboxPhoto.date}
                  </span>
                </div>
                <span className="text-white/60">UDISE+ {SCHOOL_METADATA.udiseCode}</span>
              </div>

              <h3 className="font-serif-editorial text-lg sm:text-xl font-bold text-white">
                {lang === 'hi' ? activeLightboxPhoto.titleHi : activeLightboxPhoto.titleEn}
              </h3>

              <p className="text-xs sm:text-sm text-[#FAF7F2]/85 leading-relaxed">
                {lang === 'hi' ? activeLightboxPhoto.captionHi : activeLightboxPhoto.captionEn}
              </p>
            </div>
          </div>
        </div>
      )}

      {/* ======================================================== */}
      {/* EDIT PHOTOGRAPH MODAL */}
      {/* ======================================================== */}
      {editingPhoto && (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm p-4 animate-in fade-in duration-200"
          onClick={() => setEditingPhoto(null)}
        >
          <div
            className="relative max-w-xl w-full bg-[#FAF7F2] rounded-2xl overflow-hidden shadow-2xl border border-[#DCD3C2] flex flex-col max-h-[92vh]"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Header */}
            <div className="p-4 sm:p-5 bg-[#143628] text-[#FAF7F2] flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <Edit2 className="w-5 h-5 text-[#D99B26]" />
                <div>
                  <h3 className="font-serif-editorial text-base sm:text-lg font-bold">
                    {lang === 'hi' ? 'फोटो / वीडियो बदलें या संपादित करें' : 'Edit / Change Photo or Video'}
                  </h3>
                  <p className="text-[11px] text-[#FAF7F2]/75 font-mono-code">
                    SAVED PERMANENTLY • PHOTOS (JPG/PNG) & VIDEOS (MP4/URL)
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setEditingPhoto(null)}
                className="p-1.5 rounded-lg text-white/70 hover:text-white hover:bg-white/10 transition-colors cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Form */}
            <form onSubmit={handleSaveEditedPhoto} className="p-5 overflow-y-auto space-y-4 text-xs">
              {/* Media Type Toggle */}
              <div className="flex items-center gap-2 p-1 rounded-xl bg-[#EAE1D1] border border-[#DCD3C2]">
                <button
                  type="button"
                  onClick={() => setEditMediaType('image')}
                  className={`flex-1 py-1.5 px-3 rounded-lg font-semibold flex items-center justify-center gap-1.5 transition-all cursor-pointer ${
                    editMediaType === 'image'
                      ? 'bg-[#143628] text-[#FAF7F2] shadow-xs'
                      : 'text-[#4A5550] hover:text-[#143628]'
                  }`}
                >
                  <ImageIcon className="w-3.5 h-3.5 text-[#D99B26]" />
                  <span>{lang === 'hi' ? 'फोटो (JPG / PNG)' : 'Photo (JPG / PNG)'}</span>
                </button>
                <button
                  type="button"
                  onClick={() => setEditMediaType('video')}
                  className={`flex-1 py-1.5 px-3 rounded-lg font-semibold flex items-center justify-center gap-1.5 transition-all cursor-pointer ${
                    editMediaType === 'video'
                      ? 'bg-[#143628] text-[#FAF7F2] shadow-xs'
                      : 'text-[#4A5550] hover:text-[#143628]'
                  }`}
                >
                  <Video className="w-3.5 h-3.5 text-[#D99B26]" />
                  <span>{lang === 'hi' ? 'वीडियो (MP4 / लिंक)' : 'Video (MP4 / Link)'}</span>
                </button>
              </div>

              {/* Photo / Video Replacement */}
              <div className="space-y-2">
                <label className="block font-semibold text-[#143628] uppercase font-mono-code text-[11px]">
                  {lang === 'hi'
                    ? 'फोटो या वीडियो बदलें (डिवाइस से चुनें या यूआरएल दें)'
                    : 'Photo / Video File (Upload New or Update URL)'}
                </label>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  <label className="border-2 border-dashed border-[#143628]/30 hover:border-[#143628] rounded-xl p-3 flex flex-col items-center justify-center gap-1.5 text-center cursor-pointer bg-white transition-colors">
                    <Upload className="w-5 h-5 text-[#C85A32]" />
                    <span className="font-semibold text-[#143628]">
                      {lang === 'hi' ? 'डिवाइस से फाइल चुनें' : 'Upload from Device'}
                    </span>
                    <span className="text-[10px] text-[#4A5550]">
                      JPG, PNG, WebP, MP4, WebM, MOV
                    </span>
                    <input
                      type="file"
                      accept="image/*,video/mp4,video/webm,video/quicktime,video/x-m4v,video/ogg,.jpg,.jpeg,.png,.webp,.gif,.mp4,.webm,.mov,.m4v,.ogg"
                      onChange={async (e) => {
                        const file = e.target.files?.[0];
                        if (!file) return;
                        if (isVideoFileSelected(file)) {
                          if (file.size > MAX_VIDEO_FILE_BYTES) {
                            showToast(
                              lang === 'hi'
                                ? 'वीडियो फ़ाइल १०० MB से कम होनी चाहिए'
                                : 'Video file must be 100 MB or smaller'
                            );
                            return;
                          }
                          if (editPreviewUrl && editPreviewUrl.startsWith('blob:')) {
                            URL.revokeObjectURL(editPreviewUrl);
                          }
                          setEditMediaType('video');
                          setEditFile(file);
                          setEditUrl('');
                          setEditPreviewUrl(URL.createObjectURL(file));
                          return;
                        }
                        setIsOptimizingEditFile(true);
                        setEditMediaType('image');
                        setEditFile(file);
                        setEditUrl('');
                        try {
                          const preview = await optimizeGalleryPhoto(file);
                          setEditPreviewUrl(preview);
                        } catch (err) {
                          console.error('Edit image read error:', err);
                          showToast(lang === 'hi' ? 'फ़ोटो पढ़ने में त्रुटि' : 'Failed to load selected image');
                        } finally {
                          setIsOptimizingEditFile(false);
                        }
                      }}
                      className="hidden"
                    />
                  </label>

                  <div className="border border-[#DCD3C2] rounded-xl p-2.5 bg-white flex flex-col justify-center gap-1">
                    <span className="text-[10px] font-mono-code text-[#4A5550] flex items-center gap-1">
                      <LinkIcon className="w-3 h-3 text-[#C85A32]" />
                      {lang === 'hi' ? 'इमेज / YouTube / वीडियो लिंक' : 'Image / YouTube / Video URL'}
                    </span>
                    <input
                      type="url"
                      value={editUrl}
                      onChange={(e) => {
                        const val = e.target.value;
                        setEditUrl(val);
                        if (val.trim()) {
                          setEditFile(null);
                          setEditPreviewUrl(val.trim());
                          if (isVideoMediaUrl(val.trim())) {
                            setEditMediaType('video');
                          }
                        }
                      }}
                      placeholder="https://... (.jpg, .mp4, or YouTube)"
                      className="w-full px-2 py-1.5 text-xs rounded border border-[#DCD3C2] focus:outline-none focus:ring-1 focus:ring-[#143628]"
                    />
                  </div>
                </div>

                {/* Live Preview */}
                {editPreviewUrl && (
                  <div className="relative mt-2 rounded-xl overflow-hidden border border-[#143628]/30 max-h-44 bg-black flex items-center justify-center">
                    {editMediaType === 'video' || isVideoMediaUrl(editPreviewUrl) ? (
                      getYouTubeId(editPreviewUrl) ? (
                        <img
                          src={`https://img.youtube.com/vi/${getYouTubeId(editPreviewUrl)}/hqdefault.jpg`}
                          alt="YouTube Video Preview"
                          className="max-h-44 object-contain"
                        />
                      ) : (
                        <video
                          src={editPreviewUrl}
                          controls
                          muted
                          playsInline
                          className="max-h-44 max-w-full"
                        />
                      )
                    ) : (
                      <img src={editPreviewUrl} alt="Preview" className="max-h-40 object-contain" />
                    )}
                    <span className="absolute bottom-1.5 right-1.5 px-2 py-0.5 rounded-sm bg-black/75 text-white font-mono-code text-[10px]">
                      {editMediaType === 'video' || isVideoMediaUrl(editPreviewUrl)
                        ? 'Video Ready'
                        : 'Current Photo'}
                    </span>
                  </div>
                )}

                {(editMediaType === 'video' || isVideoMediaUrl(editPreviewUrl || editUrl)) && (
                  <div>
                    <label className="block font-semibold text-[#143628] mb-1 font-mono-code text-[11px]">
                      VIDEO DURATION (OPTIONAL)
                    </label>
                    <input
                      type="text"
                      value={editDuration}
                      onChange={(e) => setEditDuration(e.target.value)}
                      placeholder="e.g. 02:30"
                      className="w-full px-3 py-1.5 rounded-lg bg-white border border-[#DCD3C2] text-[#1A211E] focus:outline-none focus:ring-1 focus:ring-[#143628]"
                    />
                  </div>
                )}
              </div>

              {/* Title (English & Hindi) */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block font-semibold text-[#143628] mb-1 font-mono-code text-[11px]">
                    TITLE (ENGLISH) *
                  </label>
                  <input
                    type="text"
                    required
                    value={editTitleEn}
                    onChange={(e) => setEditTitleEn(e.target.value)}
                    className="w-full px-3 py-2 rounded-lg bg-white border border-[#DCD3C2] text-[#1A211E] focus:outline-none focus:ring-1 focus:ring-[#143628]"
                  />
                </div>
                <div>
                  <label className="block font-semibold text-[#143628] mb-1 font-mono-code text-[11px]">
                    शीर्षक (HINDI)
                  </label>
                  <input
                    type="text"
                    value={editTitleHi}
                    onChange={(e) => setEditTitleHi(e.target.value)}
                    className="w-full px-3 py-2 rounded-lg bg-white border border-[#DCD3C2] text-[#1A211E] focus:outline-none focus:ring-1 focus:ring-[#143628]"
                  />
                </div>
              </div>

              {/* Category / Section Selection */}
              <div>
                <label className="block font-semibold text-[#143628] mb-1 font-mono-code text-[11px]">
                  SECTION / CATEGORY *
                </label>
                <select
                  value={editCategory}
                  onChange={(e) => setEditCategory(e.target.value)}
                  className="w-full px-3 py-2 rounded-lg bg-white border border-[#DCD3C2] text-[#1A211E] focus:outline-none focus:ring-1 focus:ring-[#143628]"
                >
                  {BASE_CATEGORY_OPTIONS.map((opt) => (
                    <option key={opt.id} value={opt.id}>
                      {opt.labelEn} ({opt.labelHi})
                    </option>
                  ))}
                  {allCategories
                    .filter(
                      (c) =>
                        !BASE_CATEGORY_OPTIONS.some((b) => b.id === c.id)
                    )
                    .map((c) => (
                      <option key={c.id} value={c.id}>
                        {c.labelEn}
                      </option>
                    ))}
                  <option value="__CUSTOM__">+ Create / Enter Custom Category...</option>
                </select>

                {editCategory === '__CUSTOM__' && (
                  <div className="mt-2">
                    <input
                      type="text"
                      required
                      value={editCustomCategory}
                      onChange={(e) => setEditCustomCategory(e.target.value)}
                      placeholder="Type custom category name (e.g. Annual Day, Science Fest)..."
                      className="w-full px-3 py-2 rounded-lg bg-white border border-[#143628] text-[#1A211E] focus:outline-none focus:ring-1 focus:ring-[#143628]"
                    />
                  </div>
                )}
              </div>

              {/* Caption (English & Hindi) */}
              <div className="space-y-3">
                <div>
                  <label className="block font-semibold text-[#143628] mb-1 font-mono-code text-[11px]">
                    DESCRIPTION / CAPTION (ENGLISH)
                  </label>
                  <textarea
                    rows={2}
                    value={editCaptionEn}
                    onChange={(e) => setEditCaptionEn(e.target.value)}
                    className="w-full px-3 py-2 rounded-lg bg-white border border-[#DCD3C2] text-[#1A211E] focus:outline-none focus:ring-1 focus:ring-[#143628]"
                  />
                </div>
                <div>
                  <label className="block font-semibold text-[#143628] mb-1 font-mono-code text-[11px]">
                    विवरण / कैप्शन (HINDI)
                  </label>
                  <textarea
                    rows={2}
                    value={editCaptionHi}
                    onChange={(e) => setEditCaptionHi(e.target.value)}
                    className="w-full px-3 py-2 rounded-lg bg-white border border-[#DCD3C2] text-[#1A211E] focus:outline-none focus:ring-1 focus:ring-[#143628]"
                  />
                </div>
              </div>

              {/* Location & Date */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block font-semibold text-[#143628] mb-1 font-mono-code text-[11px]">
                    LOCATION
                  </label>
                  <input
                    type="text"
                    value={editLocation}
                    onChange={(e) => setEditLocation(e.target.value)}
                    className="w-full px-3 py-2 rounded-lg bg-white border border-[#DCD3C2] text-[#1A211E] focus:outline-none focus:ring-1 focus:ring-[#143628]"
                  />
                </div>
                <div>
                  <label className="block font-semibold text-[#143628] mb-1 font-mono-code text-[11px]">
                    DATE / SESSION
                  </label>
                  <input
                    type="text"
                    value={editDate}
                    onChange={(e) => setEditDate(e.target.value)}
                    className="w-full px-3 py-2 rounded-lg bg-white border border-[#DCD3C2] text-[#1A211E] focus:outline-none focus:ring-1 focus:ring-[#143628]"
                  />
                </div>
              </div>

              {/* Set as Cover Photo Option */}
              <label className="flex items-center gap-2 p-2.5 rounded-lg bg-white border border-[#DCD3C2] cursor-pointer">
                <input
                  type="checkbox"
                  checked={editIsCover}
                  onChange={(e) => setEditIsCover(e.target.checked)}
                  className="rounded text-[#143628] focus:ring-[#143628] w-4 h-4"
                />
                <span className="font-semibold text-[#143628] flex items-center gap-1.5">
                  <Star className="w-3.5 h-3.5 text-[#D99B26] fill-current" />
                  {lang === 'hi'
                    ? 'इसे इस सेक्शन का मुख्य कवर फोटो बनाएं (सामने दिखने वाला फोटो)'
                    : 'Set as the Primary Cover Photo for this Section (Shown on front card)'}
                </span>
              </label>

              {/* Footer Actions */}
              <div className="pt-3 border-t border-[#DCD3C2] flex items-center justify-between">
                {deleteConfirmPhotoId === editingPhoto.id ? (
                  <div className="flex items-center gap-2 bg-red-50 border border-red-300 rounded-lg px-2.5 py-1.5">
                    <span className="text-xs font-bold text-red-800">
                      {lang === 'hi' ? 'हटाएं?' : 'Confirm?'}
                    </span>
                    <button
                      type="button"
                      onClick={() => handleDeletePhoto(editingPhoto.id)}
                      className="px-2.5 py-1 rounded bg-red-600 hover:bg-red-700 text-white text-xs font-bold cursor-pointer"
                    >
                      {lang === 'hi' ? 'हाँ, हटाएं' : 'Yes'}
                    </button>
                    <button
                      type="button"
                      onClick={() => setDeleteConfirmPhotoId(null)}
                      className="px-2.5 py-1 rounded bg-white border border-[#DCD3C2] text-[#1A211E] text-xs font-semibold cursor-pointer"
                    >
                      {lang === 'hi' ? 'नहीं' : 'No'}
                    </button>
                  </div>
                ) : (
                  <button
                    type="button"
                    onClick={() => setDeleteConfirmPhotoId(editingPhoto.id)}
                    className="px-3 py-2 rounded-lg bg-red-100 hover:bg-red-200 text-red-700 font-semibold flex items-center gap-1.5 cursor-pointer"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                    <span>{lang === 'hi' ? 'हटाएं' : 'Delete'}</span>
                  </button>
                )}

                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => setEditingPhoto(null)}
                    className="px-4 py-2 rounded-lg border border-[#DCD3C2] text-[#4A5550] hover:bg-[#F3EDE2] font-semibold cursor-pointer"
                  >
                    {lang === 'hi' ? 'रद्द करें' : 'Cancel'}
                  </button>
                  <button
                    type="submit"
                    disabled={isSubmittingEdit || isOptimizingEditFile}
                    className="px-5 py-2 rounded-lg bg-[#143628] text-[#FAF7F2] font-semibold hover:bg-[#1E4D39] disabled:opacity-50 transition-colors flex items-center gap-2 cursor-pointer"
                  >
                    {isSubmittingEdit || isOptimizingEditFile ? (
                      <>
                        <Loader2 className="w-4 h-4 animate-spin text-[#D99B26]" />
                        <span>
                          {isOptimizingEditFile
                            ? lang === 'hi'
                              ? 'फ़ाइल तैयार हो रही है...'
                              : 'Preparing media...'
                            : editFile && isVideoFileSelected(editFile)
                            ? lang === 'hi'
                              ? 'वीडियो अपलोड हो रहा है...'
                              : 'Uploading video...'
                            : lang === 'hi'
                            ? 'सहेजा जा रहा है...'
                            : 'Saving...'}
                        </span>
                      </>
                    ) : (
                      <>
                        <Check className="w-4 h-4 text-[#D99B26]" />
                        <span>{lang === 'hi' ? 'स्थायी रूप से सहेजें' : 'Save Changes'}</span>
                      </>
                    )}
                  </button>
                </div>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ======================================================== */}
      {/* UPLOAD / ADD PHOTO MODAL */}
      {/* ======================================================== */}
      {isUploadModalOpen && (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 backdrop-blur-sm p-4 animate-in fade-in duration-200"
          onClick={() => setIsUploadModalOpen(false)}
        >
          <div
            className="relative max-w-lg w-full bg-[#FAF7F2] rounded-2xl overflow-hidden shadow-2xl border border-[#DCD3C2] flex flex-col max-h-[90vh]"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Modal Header */}
            <div className="p-4 sm:p-5 bg-[#143628] text-[#FAF7F2] flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                {addMediaType === 'video' ? (
                  <Film className="w-5 h-5 text-[#D99B26]" />
                ) : (
                  <Camera className="w-5 h-5 text-[#D99B26]" />
                )}
                <div>
                  <h3 className="font-serif-editorial text-base sm:text-lg font-bold">
                    {lang === 'hi' ? 'नया फोटो या वीडियो जोड़ें' : 'Add Campus Photo or Video'}
                  </h3>
                  <p className="text-[11px] text-[#FAF7F2]/75 font-mono-code">
                    SAVED PERMANENTLY • JPG / PNG PHOTOS & MP4 / YOUTUBE VIDEOS
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setIsUploadModalOpen(false)}
                className="p-1.5 rounded-lg text-white/70 hover:text-white hover:bg-white/10 transition-colors cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Modal Body / Form */}
            <form onSubmit={handleAddPhotoSubmit} className="p-5 overflow-y-auto space-y-4 text-xs">
              {/* Media Type Switcher (Photo vs Video inside same gallery) */}
              <div className="flex items-center gap-2 p-1 rounded-xl bg-[#EAE1D1] border border-[#DCD3C2]">
                <button
                  type="button"
                  onClick={() => setAddMediaType('image')}
                  className={`flex-1 py-1.5 px-3 rounded-lg font-semibold flex items-center justify-center gap-1.5 transition-all cursor-pointer ${
                    addMediaType === 'image'
                      ? 'bg-[#143628] text-[#FAF7F2] shadow-xs'
                      : 'text-[#4A5550] hover:text-[#143628]'
                  }`}
                >
                  <ImageIcon className="w-3.5 h-3.5 text-[#D99B26]" />
                  <span>{lang === 'hi' ? 'फोटो (JPG / PNG)' : 'Photo (JPG / PNG)'}</span>
                </button>
                <button
                  type="button"
                  onClick={() => setAddMediaType('video')}
                  className={`flex-1 py-1.5 px-3 rounded-lg font-semibold flex items-center justify-center gap-1.5 transition-all cursor-pointer ${
                    addMediaType === 'video'
                      ? 'bg-[#143628] text-[#FAF7F2] shadow-xs'
                      : 'text-[#4A5550] hover:text-[#143628]'
                  }`}
                >
                  <Video className="w-3.5 h-3.5 text-[#D99B26]" />
                  <span>{lang === 'hi' ? 'वीडियो (MP4 / लिंक)' : 'Video (MP4 / Link)'}</span>
                </button>
              </div>

              {/* Media Source (Photo or Video) */}
              <div className="space-y-2">
                <label className="block font-semibold text-[#143628] uppercase font-mono-code text-[11px]">
                  {lang === 'hi'
                    ? '१. फोटो / वीडियो फाइल चुनें अथवा यूआरएल दें'
                    : '1. Select Photo / Video File or Paste URL'}
                </label>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  <label className="border-2 border-dashed border-[#143628]/30 hover:border-[#143628] rounded-xl p-3 flex flex-col items-center justify-center gap-1.5 text-center cursor-pointer bg-white transition-colors">
                    <Upload className="w-5 h-5 text-[#C85A32]" />
                    <span className="font-semibold text-[#143628]">
                      {lang === 'hi' ? 'डिवाइस से चुनें' : 'Upload from Device'}
                    </span>
                    <span className="text-[10px] text-[#4A5550]">
                      JPG, PNG, WebP, MP4, WebM, MOV
                    </span>
                    <input
                      type="file"
                      accept="image/*,video/mp4,video/webm,video/quicktime,video/x-m4v,video/ogg,.jpg,.jpeg,.png,.webp,.gif,.mp4,.webm,.mov,.m4v,.ogg"
                      onChange={async (e) => {
                        const file = e.target.files?.[0];
                        if (!file) return;
                        if (isVideoFileSelected(file)) {
                          if (file.size > MAX_VIDEO_FILE_BYTES) {
                            showToast(
                              lang === 'hi'
                                ? 'वीडियो फ़ाइल १०० MB से कम होनी चाहिए'
                                : 'Video file must be 100 MB or smaller'
                            );
                            return;
                          }
                          if (addPreviewUrl && addPreviewUrl.startsWith('blob:')) {
                            URL.revokeObjectURL(addPreviewUrl);
                          }
                          setAddMediaType('video');
                          setAddPhotoFile(file);
                          setAddPhotoUrl('');
                          setAddPreviewUrl(URL.createObjectURL(file));
                          return;
                        }
                        setIsOptimizingAddFile(true);
                        setAddMediaType('image');
                        setAddPhotoFile(file);
                        setAddPhotoUrl('');
                        try {
                          const preview = await optimizeGalleryPhoto(file);
                          setAddPreviewUrl(preview);
                        } catch (err) {
                          console.error('Add image read error:', err);
                          showToast(lang === 'hi' ? 'फ़ोटो पढ़ने में त्रुटि' : 'Failed to load selected image');
                        } finally {
                          setIsOptimizingAddFile(false);
                        }
                      }}
                      className="hidden"
                    />
                  </label>

                  <div className="border border-[#DCD3C2] rounded-xl p-2.5 bg-white flex flex-col justify-center gap-1">
                    <span className="text-[10px] font-mono-code text-[#4A5550] flex items-center gap-1">
                      <LinkIcon className="w-3 h-3 text-[#C85A32]" />
                      {lang === 'hi' ? 'फोटो / YouTube / वीडियो लिंक' : 'Photo / YouTube / Video URL'}
                    </span>
                    <input
                      type="url"
                      value={addPhotoUrl}
                      onChange={(e) => {
                        const url = e.target.value;
                        setAddPhotoUrl(url);
                        if (url.trim()) {
                          setAddPhotoFile(null);
                          setAddPreviewUrl(url.trim());
                          if (isVideoMediaUrl(url.trim())) {
                            setAddMediaType('video');
                          }
                        } else {
                          setAddPreviewUrl(null);
                        }
                      }}
                      placeholder="https://... (.jpg, .mp4, or YouTube)"
                      className="w-full px-2 py-1.5 text-xs rounded border border-[#DCD3C2] focus:outline-none focus:ring-1 focus:ring-[#143628]"
                    />
                  </div>
                </div>

                {/* Live Preview */}
                {addPreviewUrl && (
                  <div className="relative mt-2 rounded-xl overflow-hidden border border-[#143628]/30 max-h-44 bg-black flex items-center justify-center">
                    {addMediaType === 'video' || isVideoMediaUrl(addPreviewUrl) ? (
                      getYouTubeId(addPreviewUrl) ? (
                        <img
                          src={`https://img.youtube.com/vi/${getYouTubeId(addPreviewUrl)}/hqdefault.jpg`}
                          alt="YouTube Video Preview"
                          className="max-h-44 object-contain"
                        />
                      ) : (
                        <video
                          src={addPreviewUrl}
                          controls
                          muted
                          playsInline
                          className="max-h-44 max-w-full"
                        />
                      )
                    ) : (
                      <img src={addPreviewUrl} alt="Preview" className="max-h-40 object-contain" />
                    )}
                    <span className="absolute bottom-1.5 right-1.5 px-2 py-0.5 rounded-sm bg-black/75 text-white font-mono-code text-[10px]">
                      {addMediaType === 'video' || isVideoMediaUrl(addPreviewUrl)
                        ? 'Video Ready'
                        : 'Photo Preview Ready'}
                    </span>
                  </div>
                )}

                {(addMediaType === 'video' || isVideoMediaUrl(addPreviewUrl || addPhotoUrl)) && (
                  <div>
                    <label className="block font-semibold text-[#143628] mb-1 font-mono-code text-[11px]">
                      VIDEO DURATION (OPTIONAL)
                    </label>
                    <input
                      type="text"
                      value={addDuration}
                      onChange={(e) => setAddDuration(e.target.value)}
                      placeholder="e.g. 02:30"
                      className="w-full px-3 py-1.5 rounded-lg bg-white border border-[#DCD3C2] text-[#1A211E] focus:outline-none focus:ring-1 focus:ring-[#143628]"
                    />
                  </div>
                )}
              </div>

              {/* Title (English & Hindi) */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block font-semibold text-[#143628] mb-1 font-mono-code text-[11px]">
                    TITLE (ENGLISH) *
                  </label>
                  <input
                    type="text"
                    required
                    value={addTitleEn}
                    onChange={(e) => setAddTitleEn(e.target.value)}
                    placeholder="e.g. Smart ICT Coding Session"
                    className="w-full px-3 py-2 rounded-lg bg-white border border-[#DCD3C2] text-[#1A211E] focus:outline-none focus:ring-1 focus:ring-[#143628]"
                  />
                </div>
                <div>
                  <label className="block font-semibold text-[#143628] mb-1 font-mono-code text-[11px]">
                    शीर्षक (HINDI)
                  </label>
                  <input
                    type="text"
                    value={addTitleHi}
                    onChange={(e) => setAddTitleHi(e.target.value)}
                    placeholder="उदा. कोडिंग एवं नवाचार सत्र"
                    className="w-full px-3 py-2 rounded-lg bg-white border border-[#DCD3C2] text-[#1A211E] focus:outline-none focus:ring-1 focus:ring-[#143628]"
                  />
                </div>
              </div>

              {/* Category / Section Selection */}
              <div>
                <label className="block font-semibold text-[#143628] mb-1 font-mono-code text-[11px]">
                  SECTION / CATEGORY (एल्बम चुनें) *
                </label>
                <select
                  value={addCategory}
                  onChange={(e) => setAddCategory(e.target.value)}
                  className="w-full px-3 py-2 rounded-lg bg-white border border-[#DCD3C2] text-[#1A211E] focus:outline-none focus:ring-1 focus:ring-[#143628]"
                >
                  {BASE_CATEGORY_OPTIONS.map((opt) => (
                    <option key={opt.id} value={opt.id}>
                      {opt.labelEn} ({opt.labelHi})
                    </option>
                  ))}
                  {allCategories
                    .filter(
                      (c) =>
                        !BASE_CATEGORY_OPTIONS.some((b) => b.id === c.id)
                    )
                    .map((c) => (
                      <option key={c.id} value={c.id}>
                        {c.labelEn}
                      </option>
                    ))}
                  <option value="__CUSTOM__">+ Create New Custom Category...</option>
                </select>

                {addCategory === '__CUSTOM__' && (
                  <div className="mt-2">
                    <input
                      type="text"
                      required
                      value={addCustomCategory}
                      onChange={(e) => setAddCustomCategory(e.target.value)}
                      placeholder="Enter new category name..."
                      className="w-full px-3 py-2 rounded-lg bg-white border border-[#143628] text-[#1A211E] focus:outline-none focus:ring-1 focus:ring-[#143628]"
                    />
                  </div>
                )}
              </div>

              {/* Set as Cover Checkbox */}
              <label className="flex items-center gap-2 p-2.5 rounded-lg bg-white border border-[#DCD3C2] cursor-pointer">
                <input
                  type="checkbox"
                  checked={addAsCover}
                  onChange={(e) => setAddAsCover(e.target.checked)}
                  className="rounded text-[#143628] focus:ring-[#143628] w-4 h-4"
                />
                <span className="font-semibold text-[#143628] flex items-center gap-1.5">
                  <Star className="w-3.5 h-3.5 text-[#D99B26] fill-current" />
                  {lang === 'hi'
                    ? 'इसे इस सेक्शन का मुख्य कवर फोटो बनाएं'
                    : 'Set as Primary Cover Photo for this Section'}
                </span>
              </label>

              {/* Caption */}
              <div className="space-y-2">
                <div>
                  <label className="block font-semibold text-[#143628] mb-1 font-mono-code text-[11px]">
                    DESCRIPTION / CAPTION (ENGLISH)
                  </label>
                  <textarea
                    rows={2}
                    value={addCaptionEn}
                    onChange={(e) => setAddCaptionEn(e.target.value)}
                    placeholder="Brief description of the facility or occasion..."
                    className="w-full px-3 py-2 rounded-lg bg-white border border-[#DCD3C2] text-[#1A211E] focus:outline-none focus:ring-1 focus:ring-[#143628]"
                  />
                </div>
                <div>
                  <label className="block font-semibold text-[#143628] mb-1 font-mono-code text-[11px]">
                    विवरण / कैप्शन (HINDI)
                  </label>
                  <textarea
                    rows={2}
                    value={addCaptionHi}
                    onChange={(e) => setAddCaptionHi(e.target.value)}
                    placeholder="छायाचित्र का संक्षिप्त विवरण..."
                    className="w-full px-3 py-2 rounded-lg bg-white border border-[#DCD3C2] text-[#1A211E] focus:outline-none focus:ring-1 focus:ring-[#143628]"
                  />
                </div>
              </div>

              {/* Location & Date */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block font-semibold text-[#143628] mb-1 font-mono-code text-[11px]">
                    LOCATION
                  </label>
                  <input
                    type="text"
                    value={addLocation}
                    onChange={(e) => setAddLocation(e.target.value)}
                    placeholder="e.g. Academic Block, 1st Floor"
                    className="w-full px-3 py-2 rounded-lg bg-white border border-[#DCD3C2] text-[#1A211E] focus:outline-none focus:ring-1 focus:ring-[#143628]"
                  />
                </div>
                <div>
                  <label className="block font-semibold text-[#143628] mb-1 font-mono-code text-[11px]">
                    DATE / SESSION
                  </label>
                  <input
                    type="text"
                    value={addDate}
                    onChange={(e) => setAddDate(e.target.value)}
                    placeholder="e.g. Session 2026–27"
                    className="w-full px-3 py-2 rounded-lg bg-white border border-[#DCD3C2] text-[#1A211E] focus:outline-none focus:ring-1 focus:ring-[#143628]"
                  />
                </div>
              </div>

              {/* Actions */}
              <div className="pt-3 border-t border-[#DCD3C2] flex items-center justify-end gap-3">
                <button
                  type="button"
                  onClick={() => setIsUploadModalOpen(false)}
                  className="px-4 py-2 rounded-lg border border-[#DCD3C2] text-[#4A5550] hover:bg-[#F3EDE2] font-semibold cursor-pointer"
                >
                  {lang === 'hi' ? 'रद्द करें' : 'Cancel'}
                </button>
                <button
                  type="submit"
                  disabled={isSubmittingAdd || isOptimizingAddFile || (!addPreviewUrl && !addPhotoUrl.trim() && !addPhotoFile)}
                  className="px-5 py-2 rounded-lg bg-[#143628] text-[#FAF7F2] font-semibold hover:bg-[#1E4D39] disabled:opacity-50 transition-colors flex items-center gap-2 cursor-pointer"
                >
                  {isSubmittingAdd || isOptimizingAddFile ? (
                    <>
                      <Loader2 className="w-4 h-4 animate-spin text-[#D99B26]" />
                      <span>{isOptimizingAddFile ? (lang === 'hi' ? 'फ़ोटो तैयार हो रही है...' : 'Preparing image...') : (lang === 'hi' ? 'सहेजा जा रहा है...' : 'Saving...')}</span>
                    </>
                  ) : (
                    <>
                      <Check className="w-4 h-4 text-[#D99B26]" />
                      <span>{lang === 'hi' ? 'स्थायी रूप से सहेजें' : 'Save to Section'}</span>
                    </>
                  )}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ======================================================== */}
      {/* EDIT SECTION DETAILS MODAL */}
      {/* ======================================================== */}
      {isEditSectionModalOpen && (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm p-4 animate-in fade-in duration-200"
          onClick={() => setIsEditSectionModalOpen(false)}
        >
          <div
            className="relative max-w-lg w-full bg-[#FAF7F2] rounded-2xl overflow-hidden shadow-2xl border border-[#DCD3C2] flex flex-col max-h-[90vh]"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="p-4 sm:p-5 bg-[#143628] text-[#FAF7F2] flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <Edit2 className="w-5 h-5 text-[#D99B26]" />
                <div>
                  <h3 className="font-serif-editorial text-base sm:text-lg font-bold">
                    {lang === 'hi' ? 'वीथिका अनुभाग विवरण बदलें' : 'Edit Gallery Section Details'}
                  </h3>
                  <p className="text-[11px] text-[#FAF7F2]/75 font-mono-code">
                    SAVED PERMANENTLY • TITLE & INTRO
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setIsEditSectionModalOpen(false)}
                className="p-1.5 rounded-lg text-white/70 hover:text-white hover:bg-white/10 transition-colors cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSaveSectionMeta} className="p-5 overflow-y-auto space-y-4 text-xs">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block font-semibold text-[#143628] mb-1 font-mono-code text-[11px]">
                    SECTION BADGE (ENGLISH)
                  </label>
                  <input
                    type="text"
                    value={metaBadgeEn}
                    onChange={(e) => setMetaBadgeEn(e.target.value)}
                    className="w-full px-3 py-2 rounded-lg bg-white border border-[#DCD3C2] text-[#1A211E] focus:outline-none focus:ring-1 focus:ring-[#143628]"
                  />
                </div>
                <div>
                  <label className="block font-semibold text-[#143628] mb-1 font-mono-code text-[11px]">
                    अनुभाग बैज (HINDI)
                  </label>
                  <input
                    type="text"
                    value={metaBadgeHi}
                    onChange={(e) => setMetaBadgeHi(e.target.value)}
                    className="w-full px-3 py-2 rounded-lg bg-white border border-[#DCD3C2] text-[#1A211E] focus:outline-none focus:ring-1 focus:ring-[#143628]"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block font-semibold text-[#143628] mb-1 font-mono-code text-[11px]">
                    SECTION TITLE (ENGLISH) *
                  </label>
                  <input
                    type="text"
                    required
                    value={metaTitleEn}
                    onChange={(e) => setMetaTitleEn(e.target.value)}
                    className="w-full px-3 py-2 rounded-lg bg-white border border-[#DCD3C2] text-[#1A211E] focus:outline-none focus:ring-1 focus:ring-[#143628]"
                  />
                </div>
                <div>
                  <label className="block font-semibold text-[#143628] mb-1 font-mono-code text-[11px]">
                    अनुभाग शीर्षक (HINDI) *
                  </label>
                  <input
                    type="text"
                    required
                    value={metaTitleHi}
                    onChange={(e) => setMetaTitleHi(e.target.value)}
                    className="w-full px-3 py-2 rounded-lg bg-white border border-[#DCD3C2] text-[#1A211E] focus:outline-none focus:ring-1 focus:ring-[#143628]"
                  />
                </div>
              </div>

              <div>
                <label className="block font-semibold text-[#143628] mb-1 font-mono-code text-[11px]">
                  SECTION DESCRIPTION (ENGLISH)
                </label>
                <textarea
                  rows={3}
                  value={metaDescEn}
                  onChange={(e) => setMetaDescEn(e.target.value)}
                  className="w-full px-3 py-2 rounded-lg bg-white border border-[#DCD3C2] text-[#1A211E] focus:outline-none focus:ring-1 focus:ring-[#143628]"
                />
              </div>

              <div>
                <label className="block font-semibold text-[#143628] mb-1 font-mono-code text-[11px]">
                  अनुभाग विवरण (HINDI)
                </label>
                <textarea
                  rows={3}
                  value={metaDescHi}
                  onChange={(e) => setMetaDescHi(e.target.value)}
                  className="w-full px-3 py-2 rounded-lg bg-white border border-[#DCD3C2] text-[#1A211E] focus:outline-none focus:ring-1 focus:ring-[#143628]"
                />
              </div>

              <div className="pt-3 border-t border-[#DCD3C2] flex items-center justify-end gap-3">
                <button
                  type="button"
                  onClick={() => setIsEditSectionModalOpen(false)}
                  className="px-4 py-2 rounded-lg border border-[#DCD3C2] text-[#4A5550] hover:bg-[#F3EDE2] font-semibold cursor-pointer"
                >
                  {lang === 'hi' ? 'रद्द करें' : 'Cancel'}
                </button>
                <button
                  type="submit"
                  disabled={isSubmittingMeta}
                  className="px-5 py-2 rounded-lg bg-[#143628] text-[#FAF7F2] font-semibold hover:bg-[#1E4D39] disabled:opacity-50 transition-colors flex items-center gap-2 cursor-pointer"
                >
                  {isSubmittingMeta ? (
                    <>
                      <Loader2 className="w-4 h-4 animate-spin text-[#D99B26]" />
                      <span>{lang === 'hi' ? 'सहेजा जा रहा है...' : 'Saving...'}</span>
                    </>
                  ) : (
                    <>
                      <Check className="w-4 h-4 text-[#D99B26]" />
                      <span>{lang === 'hi' ? 'स्थायी रूप से सहेजें' : 'Save Details'}</span>
                    </>
                  )}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ======================================================== */}
      {/* RESET TO DEFAULT GALLERY MODAL */}
      {/* ======================================================== */}
      {isResetConfirmOpen && (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm p-4 animate-in fade-in duration-200"
          onClick={() => setIsResetConfirmOpen(false)}
        >
          <div
            className="relative max-w-md w-full bg-white rounded-2xl overflow-hidden shadow-2xl border border-[#DCD3C2] p-6 text-center space-y-4"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="w-12 h-12 mx-auto rounded-full bg-amber-100 text-amber-700 flex items-center justify-center">
              <AlertTriangle className="w-6 h-6" />
            </div>

            <h3 className="font-serif-editorial text-lg font-bold text-[#143628]">
              {lang === 'hi'
                ? 'मूल डिफ़ॉल्ट फोटो पर पुनर्स्थापित करें?'
                : 'Reset Gallery to Official Defaults?'}
            </h3>

            <p className="text-xs text-[#4A5550] leading-relaxed">
              {lang === 'hi'
                ? 'यह आपके द्वारा जोड़े गए या बदले गए सभी छायाचित्रों को रीसेट करके आधिकारिक विद्यालय डिफ़ॉल्ट फोटो सूची बहाल कर देगा।'
                : 'This will reset all custom photo changes and restore the official institutional photo gallery defaults.'}
            </p>

            <div className="pt-2 flex items-center justify-center gap-3">
              <button
                type="button"
                onClick={() => setIsResetConfirmOpen(false)}
                className="px-4 py-2 rounded-lg border border-[#DCD3C2] text-[#4A5550] font-semibold text-xs hover:bg-[#FAF7F2] cursor-pointer"
              >
                {lang === 'hi' ? 'रद्द करें' : 'Cancel'}
              </button>
              <button
                type="button"
                onClick={handleResetToDefaults}
                className="px-4 py-2 rounded-lg bg-[#C85A32] text-white font-semibold text-xs hover:bg-[#b04b26] cursor-pointer shadow-sm"
              >
                {lang === 'hi' ? 'हां, रीसेट करें' : 'Yes, Restore Defaults'}
              </button>
            </div>
          </div>
        </div>
      )}
    </section>
  );
};
