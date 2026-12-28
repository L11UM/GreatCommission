import { slugify } from "./slug";

/** The 193 member states of the United Nations, in English short form, alphabetical. */
export const unMemberStates = [
  "Afghanistan", "Albania", "Algeria", "Andorra", "Angola", "Antigua and Barbuda", "Argentina", "Armenia", "Australia",
  "Austria", "Azerbaijan", "Bahamas", "Bahrain", "Bangladesh", "Barbados", "Belarus", "Belgium", "Belize", "Benin",
  "Bhutan", "Bolivia", "Bosnia and Herzegovina", "Botswana", "Brazil", "Brunei", "Bulgaria", "Burkina Faso", "Burundi",
  "Cabo Verde", "Cambodia", "Cameroon", "Canada", "Central African Republic", "Chad", "Chile", "China", "Colombia",
  "Comoros", "Congo", "Costa Rica", "Côte d’Ivoire", "Croatia", "Cuba", "Cyprus", "Czechia", "Democratic Republic of the Congo",
  "Denmark", "Djibouti", "Dominica", "Dominican Republic", "Ecuador", "Egypt", "El Salvador", "Equatorial Guinea",
  "Eritrea", "Estonia", "Eswatini", "Ethiopia", "Fiji", "Finland", "France", "Gabon", "Gambia", "Georgia", "Germany",
  "Ghana", "Greece", "Grenada", "Guatemala", "Guinea", "Guinea-Bissau", "Guyana", "Haiti", "Honduras", "Hungary",
  "Iceland", "India", "Indonesia", "Iran", "Iraq", "Ireland", "Israel", "Italy", "Jamaica", "Japan", "Jordan",
  "Kazakhstan", "Kenya", "Kiribati", "Kuwait", "Kyrgyzstan", "Laos", "Latvia", "Lebanon", "Lesotho", "Liberia", "Libya",
  "Liechtenstein", "Lithuania", "Luxembourg", "Madagascar", "Malawi", "Malaysia", "Maldives", "Mali", "Malta",
  "Marshall Islands", "Mauritania", "Mauritius", "Mexico", "Micronesia", "Moldova", "Monaco", "Mongolia", "Montenegro",
  "Morocco", "Mozambique", "Myanmar", "Namibia", "Nauru", "Nepal", "Netherlands", "New Zealand", "Nicaragua", "Niger",
  "Nigeria", "North Korea", "North Macedonia", "Norway", "Oman", "Pakistan", "Palau", "Panama", "Papua New Guinea",
  "Paraguay", "Peru", "Philippines", "Poland", "Portugal", "Qatar", "Romania", "Russia", "Rwanda", "Saint Kitts and Nevis",
  "Saint Lucia", "Saint Vincent and the Grenadines", "Samoa", "San Marino", "Sao Tome and Principe", "Saudi Arabia",
  "Senegal", "Serbia", "Seychelles", "Sierra Leone", "Singapore", "Slovakia", "Slovenia", "Solomon Islands", "Somalia",
  "South Africa", "South Korea", "South Sudan", "Spain", "Sri Lanka", "Sudan", "Suriname", "Sweden", "Switzerland",
  "Syria", "Tajikistan", "Tanzania", "Thailand", "Timor-Leste", "Togo", "Tonga", "Trinidad and Tobago", "Tunisia",
  "Türkiye", "Turkmenistan", "Tuvalu", "Uganda", "Ukraine", "United Arab Emirates", "United Kingdom", "United States",
  "Uruguay", "Uzbekistan", "Vanuatu", "Venezuela", "Vietnam", "Yemen", "Zambia", "Zimbabwe",
] as const;

export type Nation = { name: string; slug: string; inText: string; operationWorld: string };

/** Names that take "the" in a sentence. */
const withArticle = new Set([
  "Bahamas", "Central African Republic", "Comoros", "Democratic Republic of the Congo", "Dominican Republic", "Gambia",
  "Maldives", "Marshall Islands", "Netherlands", "Philippines", "Solomon Islands", "United Arab Emirates",
  "United Kingdom", "United States",
]);

/** Operation World's page names, where they differ from ours. Checked against its country list on December 28, 2026. */
const operationWorldNames: Record<string, string> = {
  Bahamas: "bahamas-the",
  China: "china-peoples-republic",
  Congo: "congo-republic-of",
  "Côte d’Ivoire": "cote-divoire",
  "Democratic Republic of the Congo": "congo-democratic-republic-of",
  Gambia: "gambia-the",
  Micronesia: "micronesia-federated-states-of",
  "North Korea": "korea-democratic-peoples-rep",
  "Saint Kitts and Nevis": "saint-kitts-nevis",
  "Saint Vincent and the Grenadines": "saint-vincent",
  "Sao Tome and Principe": "sao-tome-principe",
  "South Korea": "korea-republic-of",
  "Trinidad and Tobago": "trinidad-tobago",
  Türkiye: "turkey",
  "United Kingdom": "united-kingdom-of-gb-ni",
  "United States": "united-states-of-america",
};

export const nations: Nation[] = unMemberStates.map((name) => ({
  name,
  slug: slugify(name),
  inText: withArticle.has(name) ? `the ${name}` : name,
  operationWorld: `https://operationworld.org/locations/${operationWorldNames[name] ?? slugify(name)}/`,
}));

export const findNation = (slug: string) => nations.find((nation) => nation.slug === slug);
