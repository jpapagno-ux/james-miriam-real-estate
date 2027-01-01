/**
 * Invented listings in RESO shape. No real address, broker or MLS record.
 * Private fields are planted on purpose so the tests can prove they never reach the database.
 */
export const SECRET = "SECRET-DO-NOT-STORE";

const AREAS = {
  SYN_KEYS: [["Key Largo", "33037"], ["Islamorada", "33036"], ["Marathon", "33050"], ["Key West", "33040"], ["Summerland Key", "33042"]],
  SYN_MIAMI: [["Key Biscayne", "33149"], ["Miami Beach", "33140"], ["Bay Harbor Islands", "33154"], ["North Bay Village", "33141"], ["Fisher Island", "33109"]],
};

export function makeListing(source, i, over = {}) {
  const [city, zip] = AREAS[source][i % 5];
  const day = new Date(Date.UTC(2026, 11, 1, 12, 0, i)).toISOString();
  return {
    ListingKey: `${source}-${i}`, ListingId: `T${100000 + i}`, StandardStatus: "Active", PropertyType: i % 10 === 9 ? "Land" : "Residential", NewConstructionYN: i % 10 === 8,
    ListPrice: 900000 + i * 25000, OriginalListPrice: 950000 + i * 25000, BedroomsTotal: 2 + (i % 5), BathroomsFull: 2 + (i % 3), BathroomsHalf: i % 2, BathroomsTotalInteger: 2 + (i % 3) + (i % 2),
    LivingArea: 1500 + i * 7, LivingAreaUnits: "Square Feet", LotSizeSquareFeet: 8000 + i * 10, YearBuilt: 1970 + (i % 55), WaterfrontYN: i % 2 === 0, WaterfrontFeatures: i % 2 === 0 ? ["Canal Front"] : [], PoolPrivateYN: i % 3 === 0,
    StreetNumber: String(100 + i), StreetName: source === "SYN_KEYS" ? "Testfish" : "Samplewood", StreetSuffix: "Lane", City: city, PostalCode: zip, CountyOrParish: source === "SYN_KEYS" ? "Monroe" : "Miami-Dade", Latitude: 25.1, Longitude: -80.4,
    PublicRemarks: "Synthetic test listing.", ListOfficeName: "Example Realty", ListOfficePhone: "305-555-0100", ListAgentFullName: "Test Agent",
    InternetEntireListingDisplayYN: true, InternetAddressDisplayYN: true, InternetAutomatedValuationDisplayYN: true, InternetConsumerCommentYN: true, ModificationTimestamp: day, PhotosChangeTimestamp: day,
    PrivateRemarks: SECRET, ShowingInstructions: SECRET, LockBoxSerialNumber: SECRET, OwnerName: SECRET, OccupantPhone: SECRET,
    Media: [1, 2, 3].map((n) => ({ MediaKey: `${source}-${i}-m${n}`, MediaURL: `https://media.example.com/${source}/${i}/${n}.jpg`, Order: n, MediaCategory: "Photo" })),
    OpenHouse: [], ...over,
  };
}
export const makeFeed = (source, n) => Array.from({ length: n }, (_, i) => makeListing(source, i));
export const openHouse = (key, start, end, over = {}) => ({ OpenHouseKey: key, OpenHouseStartTime: start, OpenHouseEndTime: end, OpenHouseStatus: "Active", OpenHouseType: "Public", ModificationTimestamp: start, ...over });
