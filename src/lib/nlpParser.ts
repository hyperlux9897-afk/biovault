import { ParsedCommandResult, SampleType } from './types';

export const parseNaturalLanguage = (text: string): ParsedCommandResult | null => {
  const cleaned = text.trim();
  if (!cleaned) return null;

  const freezerMatch = cleaned.match(/(freezer\s+[^\s,]+(?:\s+[^\s,]+)*?|-[0-9]{2}\s*°?c\s*[^\s,]*(?:\s+[^\s,]+)*)/i);
  const rackMatch = cleaned.match(/\brack\s+([a-z0-9_-]+)/i);
  const boxMatch = cleaned.match(/\bbox\s+([a-z0-9_-]+)/i);
  const slotMatch = cleaned.match(/\b(?:slots?|at|in)\s+([A-I][1-9])(?:\s*(?:to|-)\s*([A-I][1-9]))?/i);

  // "Put 3 vials of HEK293 P12 in Box 1 slots A1 to A3"
  const addMatch = cleaned.match(/(?:put|add|store)\s+(\d+)\s+(?:vials?\s+of\s+)?(.*?)(?=\s+(?:in|into)\b|$)/i);
  if (addMatch) {
    const count = parseInt(addMatch[1], 10);
    const sampleInfo = addMatch[2].trim();
    const parts = sampleInfo.split(/\s+/);
    let sampleName = sampleInfo;
    let passageOrConcentration = '';
    const last = parts[parts.length - 1];
    if (parts.length > 1 && (/^P\d+$/i.test(last) || /\d+(?:ng|ug|mg|ul|ml|uM|mM)/i.test(last))) {
      passageOrConcentration = last;
      sampleName = parts.slice(0, -1).join(' ');
    }
    return {
      action: 'add',
      count,
      freezerName: freezerMatch?.[1]?.trim(),
      rackName: rackMatch ? `Rack ${rackMatch[1]}` : undefined,
      boxName: boxMatch ? `Box ${boxMatch[1]}` : undefined,
      slotStart: slotMatch?.[1]?.toUpperCase(),
      slotEnd: (slotMatch?.[2] || slotMatch?.[1])?.toUpperCase(),
      sampleName,
      passageOrConcentration,
      sampleType: inferSampleType(sampleName),
    };
  }

  // "Remove sample from A1" / "Move A1 to B2"
  const removeMatch = cleaned.match(/(?:remove|delete|clear)\s+(?:sample\s+)?(?:from\s+)?([A-I][1-9])/i);
  if (removeMatch) {
    return { action: 'remove', freezerName: freezerMatch?.[1]?.trim(), rackName: rackMatch ? `Rack ${rackMatch[1]}` : undefined, boxName: boxMatch ? `Box ${boxMatch[1]}` : undefined, slotStart: removeMatch[1].toUpperCase(), slotEnd: removeMatch[1].toUpperCase() };
  }
  const moveMatch = cleaned.match(/(?:move)\s+([A-I][1-9])\s+to\s+([A-I][1-9])/i);
  if (moveMatch) {
    return { action: 'move', freezerName: freezerMatch?.[1]?.trim(), rackName: rackMatch ? `Rack ${rackMatch[1]}` : undefined, boxName: boxMatch ? `Box ${boxMatch[1]}` : undefined, slotStart: moveMatch[1].toUpperCase(), slotEnd: moveMatch[2].toUpperCase() };
  }

  return null;
};

export const inferSampleType = (name: string): SampleType => {
  const n = name.toLowerCase();
  if (n.includes('cell') || n.includes('line') || n.includes('hek') || n.includes('cho') || n.includes('hela')) return 'Cell Line';
  if (n.includes('plasmid') || n.includes('puc') || n.includes('pet') || n.includes('dna')) return 'Plasmid';
  if (n.includes('antibody') || n.includes('anti-') || n.includes('igg')) return 'Antibody';
  if (n.includes('enzyme') || n.includes('polymerase') || n.includes('ligase') || n.includes('restric')) return 'Enzyme';
  return 'Other';
};
