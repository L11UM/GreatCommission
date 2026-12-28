/**
 * Shortened copies of four GOV.UK travel advice pages, as they stood on December 28, 2026.
 * Contains public sector information licensed under the Open Government Licence v3.0.
 */
const fcdo = '<abbr title="Foreign, Commonwealth &amp; Development Office">FCDO</abbr>';

export const sudan = {
  base_path: "/foreign-travel-advice/sudan",
  public_updated_at: "2026-05-11T15:07:13Z",
  details: {
    country: { name: "Sudan" },
    alert_status: ["avoid_all_travel_to_parts"],
    change_history: [
      { note: "Updated information on operations in Sudanese airports ('Safety and security' page).", public_timestamp: "2026-05-11T15:07:13Z" },
      { note: "New information about dual nationals returning to the UK (‘Entry requirements’ page).", public_timestamp: "2025-12-10T12:41:08Z" },
    ],
    parts: [
      {
        slug: "warnings-and-insurance",
        body: `\n<div role="note" aria-label="Warning" class="application-notice help-notice">\n<p>Your travel insurance could be invalidated if you travel against advice from the Foreign, Commonwealth &amp; Development Office (FCDO). </p>\n</div>\n\n<h2 id="areas">Areas where ${fcdo} advises against travel</h2>\n\n<p>${fcdo} advises against all travel to Sudan because of the ongoing military conflict in Khartoum and other parts of the country. This does not include the Hala’ib Triangle and the Bir Tawil Trapezoid where ${fcdo} advises against all but essential travel.</p>\n\n<p>There have been several ceasefires, but these have been regularly broken. </p>\n\n<p>Monitor travel advice and other media reports for the latest information. </p>\n\n<h3 id="get-help-in-sudan">Get help in Sudan </h3>\n\n<p>The British Embassy in Khartoum is closed due to the conflict.</p>\n\n<h3 id="leaving-sudan">Leaving Sudan </h3>\n\n<p>The UK government is no longer evacuating people from Sudan. </p>\n\n<h2 id="travel-insurance-">Travel insurance </h2>\n\n<p>If you choose to travel against ${fcdo} advice, research your destinations.</p>\n`,
      },
      { slug: "entry-requirements", body: "<h2>Visa requirements </h2><p>You must have a visa to enter Sudan. </p>" },
      {
        slug: "safety-and-security",
        body: `<h2 id="terrorism">Terrorism </h2>\n\n<p>There is a high threat of terrorist attack globally affecting UK interests and British nationals, including from groups and individuals who view the UK and British nationals as targets. Stay aware of your surroundings at all times. </p>\n\n<h3 id="terrorism-in-sudan">Terrorism in Sudan </h3>\n\n<div role="note"><p>Terrorists are likely to try to carry out attacks in Sudan</p>\n</div>\n\n<p>Terrorism attacks could be indiscriminate, including in places frequented by foreigners, such as: </p>\n\n<ul>\n <li>transport hubs </li>\n <li>hotels </li>\n</ul>\n\n<p>Stay aware of your surroundings, keep up to date with local media reports and follow the advice of local authorities. </p>`,
      },
    ],
  },
};

export const nigeria = {
  base_path: "/foreign-travel-advice/nigeria",
  public_updated_at: "2026-12-17T10:43:21Z",
  details: {
    country: { name: "Nigeria" },
    alert_status: ["avoid_all_travel_to_parts", "avoid_all_but_essential_travel_to_parts"],
    change_history: [
      { note: "Updated information about overseas adoption, including restrictions on adopting children from Nigeria (‘Safety and security’ page).\r\n\r\n", public_timestamp: "2026-12-17T10:43:21Z" },
      { note: "This travel advice has been reviewed for accuracy with changes made throughout, including on Terrorism and Crime. Addition of information that the Ebola outbreak has been declared over (‘Safety and security’ and ‘Health’ pages).", public_timestamp: "2026-12-10T15:42:23Z" },
      { note: "Updated information about Ebola screening and Healthcare in Nigeria (‘Entry requirements’ and ‘Health’ pages).", public_timestamp: "2026-10-28T13:48:23Z" },
      { note: "FCDO now advises against all travel to Sokoto State. FCDO continues to advise against all travel and all but essential travel to other parts of Nigeria (‘Warnings and insurance’ page).", public_timestamp: "2026-10-16T14:52:35Z" },
      { note: "New information about on Governorship elections taking place in Osun State on 15 August ('Warnings and insurance' page).", public_timestamp: "2026-08-13T13:02:36Z" },
      { note: "FCDO now advises against all but essential travel to Kaduna State and to the whole of Kebbi State (‘Warnings and insurance’ and ‘Regional risks’ pages). ", public_timestamp: "2025-09-02T08:01:02Z" },
    ],
    parts: [
      {
        slug: "warnings-and-insurance",
        body: `<h2>Areas where ${fcdo} advises against travel</h2>\n<h3>North East Nigeria</h3>\n<p>${fcdo} advises against all travel to:</p>\n\n<ul>\n <li>Borno State</li>\n <li>Yobe State</li>\n <li>Adamawa State</li>\n <li>Gombe State</li>\n</ul>\n\n<p>${fcdo} advises against all but essential travel to:</p>\n\n<ul>\n <li>Bauchi state</li>\n</ul>`,
      },
      {
        slug: "safety-and-security",
        body: `<h2>Crime</h2><h3 id="kidnapping-for-ransom">Kidnapping for ransom</h3>\n\n<p>There is a high threat of kidnapping across Nigeria. Kidnappings happen in both rural and urban areas, including on roads between towns and cities. British nationals could be targeted, including people travelling for work or visiting friends and relatives. </p>\n\n<p>The threat varies by location. Armed criminal groups carry out kidnappings in the north-west and north-central regions. There is also a high threat of kidnapping by terrorist groups in the north-east. However, kidnappings are not limited to these areas. </p>\n\n<ul>\n <li>\n <p>check current security conditions along your whole route </p>\n </li></ul><p>Do not assume that major roads are safe. Travelling during daylight does not remove the risk of kidnapping. </p><h3 id="methanol-poisoning">Methanol poisoning</h3><p>There have been deaths and cases of serious illness caused by alcoholic drinks containing methanol in Nigeria.</p><h2>Laws and cultural differences</h2><h3>LGBT+ travellers</h3><p>There is an increased risk of violence, attacks and threats.</p>`,
      },
      {
        slug: "regional-risks",
        body: `<p>Insecurity is increasing across Nigeria. Kidnapping, violent crime, and intercommunal violence occur throughout all regions of Nigeria. You should also read <a href="/x">${fcdo}’s overall travel advice</a>.</p>\n\n<h2 id="north-east-nigeria">North East Nigeria</h2>\n\n<p>${fcdo} advises against all travel to:</p>\n\n<ul>\n <li>Borno State</li></ul>\n\n<p>There is a high and increasing threat from Boko Haram or Islamic State West Africa, particularly around transport hubs, religious areas and large gatherings. Humanitarian personnel, vehicles, supplies and infrastructure can be targeted by terrorists and criminals.</p>\n\n<p>There is a high threat of kidnap and violent attacks. Intercommunal tensions can lead to outbreaks of violence. During the dry season, between March and November, when roads are more easily accessible this risk is heightened. </p>\n\n<p>Regular military operations are ongoing in Adamawa, Borno and Yobe states. There is a risk of retaliatory attacks.</p>\n\n<p>If you’re in the north-east against ${fcdo} advice, keep in touch with the authorities.</p>\n\n<h2 id="north-west-nigeria">North West Nigeria</h2>\n\n<p>Banditry and violent attacks are frequent and there is a high threat of kidnap. Transport routes can be vulnerable to attacks by bandits and armed groups. If you’re travelling in the north-west against ${fcdo} advice, be extremely cautious and monitor local media.</p>`,
      },
    ],
  },
};

export const ukraine = {
  base_path: "/foreign-travel-advice/ukraine",
  details: {
    country: { name: "Ukraine" },
    alert_status: ["avoid_all_travel_to_parts", "avoid_all_but_essential_travel_to_parts"],
    change_history: [],
    parts: [
      {
        slug: "warnings-and-insurance",
        body: `<h2>Areas where ${fcdo} advises against travel</h2><h3>Crimea</h3><p>${fcdo} advises against all travel to Crimea. </p><h3>Border with Belarus</h3><p>${fcdo} advises against all travel to within 50km of the border with Belarus in the following regions:</p><ul><li><p>Volyn</p></li><li><p>Rivne</p></li><li><p>Zhytomyr</p></li></ul><h3>All other regions of Ukraine</h3><p>${fcdo} advises against all travel to all other regions of Ukraine (with the exception of some Western regions; see below).</p><h2>Areas where ${fcdo} advises against all but essential travel</h2><p>${fcdo} advises against all but essential travel to the following regions in western Ukraine:</p><h3>All parts:</h3><ul><li>Zakarpattia</li><li>Lviv</li></ul><h3>Parts further than 50km from the border with Belarus:</h3><p>(see Border with Belarus above)</p><ul><li>Volyn</li></ul><h2>Russian invasion of Ukraine</h2><p>Russia continues to invade Ukraine. Russian missile and drone attacks take place frequently across the country.</p><p>There is an ongoing risk of harm to British nationals. While these are more frequent where ${fcdo} advises against all travel, they can also happen in the western regions.</p><h2>British nationals fighting in Ukraine</h2><p>The risk to life, or of maltreatment, is high.</p>`,
      },
    ],
  },
};

export const israel = {
  base_path: "/foreign-travel-advice/israel",
  details: {
    country: { name: "Israel" },
    alert_status: ["avoid_all_travel_to_parts", "avoid_all_but_essential_travel_to_parts"],
    change_history: [],
    parts: [
      {
        slug: "warnings-and-insurance",
        body: `<h2>Areas where ${fcdo} advises against travel</h2><h3>Gaza</h3><p>${fcdo} advises against all travel to Gaza</p><h3>Areas near Gaza</h3><p>${fcdo} advises against all travel within 500m of the border with Gaza</p><h3>The West Bank</h3><p>${fcdo} advises against all travel to:</p><ul><li>Tulkarm Governorate, Jenin Governorate, and Tubas Governorate except Route 90</li></ul><h2>Regional tensions</h2><p>The context in the Middle East remains deeply unpredictable and the risk of sudden escalation is high.</p>`,
      },
    ],
  },
};
