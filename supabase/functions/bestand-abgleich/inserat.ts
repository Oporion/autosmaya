// deno-lint-ignore-file no-explicit-any
/** Übersetzt ein Inserat von mobile.de in unser Fahrzeug. Genutzt von der Verwaltung (Import von Hand) und vom stündlichen Abgleich. */
const FUEL: Record<string, string> = { DIESEL: 'Diesel', PETROL: 'Benzin', HYBRID: 'Hybrid', HYBRID_DIESEL: 'Hybrid (Diesel)', HYBRID_PLUGIN: 'Plug-in-Hybrid', ELECTRIC: 'Elektro', ELECTRICITY: 'Elektro', LPG: 'Autogas (LPG)', CNG: 'Erdgas (CNG)' };
const GEARBOX: Record<string, string> = { AUTOMATIC_GEAR: 'Automatik', MANUAL_GEAR: 'Schaltgetriebe', SEMIAUTOMATIC_GEAR: 'Halbautomatik' };

export type Entwurf = { brand: string; model: string; year: number; price: number; mileage: number; description: string; images: string[]; additionalFeatures: string[]; condition: Record<string, unknown>; specs: Record<string, string> };

export function ausInserat(ad: any): Entwurf {
  // Größtes vorhandenes Bild
  const images: string[] = (ad.images || []).map((img: any) => img.xxl || img.xl || img.l || img.m || img.s).filter(Boolean);
  // Comprehensive feature mapping
  const features: string[] = [];
  if (ad.abs) features.push('ABS');
  if (ad.esp) features.push('ESP');
  if (ad.bluetooth) features.push('Bluetooth');
  if (ad.navigationSystem) features.push('Navigationssystem');
  if (ad.sunroof) features.push('Schiebedach');
  if (ad.leatherSteeringWheel) features.push('Lederlenkrad');
  if (ad.electricTailgate) features.push('Elektrische Heckklappe');
  if (ad.electricHeatedSeats || ad.seatHeating) features.push('Sitzheizung');
  if (ad.climatisation) features.push(ad.climatisation.includes('AUTOMATIC') ? 'Klimaautomatik' : 'Klimaanlage');
  if (ad.alloyWheels) features.push('Leichtmetallfelgen');
  if (ad.isofix) features.push('Isofix');
  if (ad.automaticRainSensor) features.push('Regensensor');
  if (ad.lightSensor) features.push('Lichtsensor');
  if (ad.centralLocking) features.push('Zentralverriegelung');
  if (ad.electricAdjustableSeats) features.push('Elektr. Sitzeinstellung');
  if (ad.electricExteriorMirrors) features.push('Elektr. Seitenspiegel');
  if (ad.electricWindows) features.push('Elektr. Fensterheber');
  if (ad.frontFogLights) features.push('Nebelscheinwerfer');
  if (ad.handsFreePhoneSystem) features.push('Freisprecheinrichtung');
  if (ad.headUpDisplay) features.push('Head-Up Display');
  if (ad.immobilizer) features.push('Wegfahrsperre');
  if (ad.multifunctionalWheel) features.push('Multifunktionslenkrad');
  if (ad.onBoardComputer) features.push('Bordcomputer');
  if (ad.speedControl) features.push('Tempomat');
  if (ad.powerAssistedSteering) features.push('Servolenkung');
  if (ad.alarmSystem) features.push('Alarmanlage');
  if (ad.armRest) features.push('Armlehne');
  if (ad.hillStartAssist) features.push('Berganfahrassistent');
  if (ad.lumbarSupport) features.push('Lordosenstütze');
  if (ad.massageSeats) features.push('Massagesitze');
  if (ad.fatigueWarningSystem) features.push('Müdigkeitswarner');
  if (ad.emergencyCallSystem) features.push('Notrufsystem');
  if (ad.tirePressureMonitoring) features.push('Reifendruckkontrolle');
  if (ad.paddleShifters) features.push('Schaltwippen');
  if (ad.soundSystem) features.push('Soundsystem');
  if (ad.usb) features.push('USB');
  if (ad.highBeamAssist) features.push('Fernlichtassistent');
  if (ad.distanceWarningSystem) features.push('Abstandswarner');
  if (ad.ambientLighting) features.push('Ambiente-Beleuchtung');
  if (ad.carplay) features.push('Apple CarPlay');
  if (ad.androidAuto) features.push('Android Auto');
  if (ad.digitalCockpit) features.push('Volldigitales Kombiinstrument');
  if (ad.wirelessCharging) features.push('Induktionsladen für Smartphones');
  if (ad.keylessEntry) features.push('Schlüssellose Zentralverriegelung');
  if (ad.laneDepartureWarning) features.push('Spurhalteassistent');
  if (ad.blindSpotMonitor) features.push('Totwinkel-Assistent');
  
  // Parking assistants mapping
  if (ad.parkingAssistants) {
    if (ad.parkingAssistants.includes('FRONT_SENSORS')) features.push('Einparkhilfe vorne');
    if (ad.parkingAssistants.includes('REAR_SENSORS')) features.push('Einparkhilfe hinten');
    if (ad.parkingAssistants.includes('CAM_360_DEGREES')) features.push('360°-Kamera');
    if (ad.parkingAssistants.includes('AUTOMATIC_PARKING')) features.push('Selbstlenkende Systeme');
  }
  
  // Headlight mapping
  if (ad.headlightType === 'LED_HEADLIGHTS') features.push('LED-Scheinwerfer');
  if (ad.daytimeRunningLamps === 'LED_RUNNING_LIGHTS') features.push('LED-Tagfahrlicht');
  if (ad.bendingLightsType) features.push('Kurvenlicht');

  // Description parsing & cleaning
  let rawDesc = ad.description || ad.modelDescription || '';
  rawDesc = rawDesc.replace(/\\\\/g, '\n').replace(/\\/g, '\n');
  
  const sonderMatch = rawDesc.match(/\*\*Sonderausstattung:\*\*\n(.*?)(?=\n\*\*|$)/s);
  if (sonderMatch) {
    features.push(...sonderMatch[1].split(',').map((s: string) => s.trim()).filter(Boolean));
    // Replace commas with newlines in the description for better readability
    rawDesc = rawDesc.replace(sonderMatch[1], sonderMatch[1].replace(/,\s*/g, '\n- '));
  }

  const weitereMatch = rawDesc.match(/\*\*Weitere Ausstattung:\*\*\n(.*?)(?=\n\*\*|$)/s);
  if (weitereMatch) {
    features.push(...weitereMatch[1].split(',').map((s: string) => s.trim()).filter(Boolean));
    rawDesc = rawDesc.replace(weitereMatch[1], weitereMatch[1].replace(/,\s*/g, '\n- '));
  }
  
  // Clean up remaining description formatting
  const cleanDesc = rawDesc.replace(/\*\*(.*?)\*\*/g, '$1').trim();
  
  // Deduplicate features (since API booleans might overlap with parsed text)
  const uniqueFeatures = Array.from(new Set(features));
  
  // Helper for colors
  const colorMap: Record<string, string> = {
    'BLACK': 'Schwarz', 'WHITE': 'Weiß', 'GREY': 'Grau', 'SILVER': 'Silber', 
    'BLUE': 'Blau', 'RED': 'Rot', 'GREEN': 'Grün', 'YELLOW': 'Gelb', 'ORANGE': 'Orange'
  };
  const interiorMap: Record<string, string> = {
    'ALCANTARA': 'Alcantara', 'LEATHER': 'Leder', 'PARTIAL_LEATHER': 'Teilleder', 'CLOTH': 'Stoff', 'VELOUR': 'Velours'
  };
  const doorsMap: Record<string, string> = {
    'TWO_OR_THREE': '2/3', 'FOUR_OR_FIVE': '4/5', 'SIX_OR_SEVEN': '6/7'
  };

  return {
    brand: ad.make || '', model: ad.model || '',
    year: ad.firstRegistration ? parseInt(ad.firstRegistration.substring(0, 4), 10) : 0,
    price: ad.price?.consumerPriceGross ? Math.round(parseFloat(ad.price.consumerPriceGross)) : 0,
    mileage: ad.mileage || 0, description: cleanDesc, images, additionalFeatures: uniqueFeatures,
    condition: {
       type: ad.condition === 'NEW' ? 'Neu' : 'Gebraucht',
       accident: ad.accidentDamaged || false,
       previousOwners: ad.numberOfPreviousOwners || 0,
       warranty: ad.warranty || false,
       serviceHistory: ad.fullServiceHistory || false,
    },
    specs: {
       engine: '',
       power: ad.power ? `${ad.power} kW` : '',
       transmission: GEARBOX[ad.gearbox] || '',
       fuelType: FUEL[ad.fuel] || '',
       color: colorMap[ad.exteriorColor] || ad.exteriorColor || '',
       interiorColor: interiorMap[ad.interiorType] || ad.interiorType || '',
       doors: doorsMap[ad.doors] || ad.doors || '',
       seats: ad.seats ? ad.seats.toString() : '',
       emissionClass: ad.emissionClass ? ad.emissionClass.replace('EURO', 'Euro ') : '',
       environmentBadge: ad.emissionSticker === 'EMISSIONSSTICKER_GREEN' ? '4 (Grün)' : '',
       inspection: ad.newHuAu ? 'Neu' : '',
       hubraum: ad.cubicCapacity ? `${ad.cubicCapacity} cm³` : '',
       category: ad.category || '',
       cylinders: ad.cylinder ? ad.cylinder.toString() : '',
       tankVolume: ad.fuelTankVolume ? `${ad.fuelTankVolume} l` : '',
       trailerLoad: ad.trailerLoadBraked ? `${ad.trailerLoadBraked} kg (gebremst)` : '',
       consumption: ad.consumptions && ad.consumptions.length > 0 ? `${ad.consumptions[0].consumptionCombined} l/100km` : '',
       emissions: ad.emissions && ad.emissions.length > 0 ? `${ad.emissions[0].co2EmissionCombined} g/km` : '',
       airConditioning: ad.climatisation ? (ad.climatisation.includes('AUTOMATIC') ? 'Klimaautomatik' : 'Klimaanlage') : '',
       parkingAssist: ad.parkingAssistants ? ad.parkingAssistants.map((p:string) => p === 'FRONT_SENSORS' ? 'Vorne' : p === 'REAR_SENSORS' ? 'Hinten' : p === 'CAM_360_DEGREES' ? '360°-Kamera' : p === 'AUTOMATIC_PARKING' ? 'Selbstlenkend' : p).join(', ') : '',
       airbags: ad.airbag ? ad.airbag.replace(/_/g, ' ') : ''
    },
  };
}
