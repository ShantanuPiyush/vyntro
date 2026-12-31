// [key, label, type, required, options]  (dropdown values backend ke hisaab se badal lein)
const INDUSTRY = ["Furniture & Home Decor", "Handicrafts", "Textiles", "Other"];
const TYPES = ["Manufacturer", "Trader", "Retailer", "Wholesaler", "Exporter"];
const CATEGORY = ["Furniture & Home Decor", "Office Furniture", "Home Furniture", "Sustainable Furniture"];

export const SECTIONS = [
  { title: "Basic Information", fields: [
    ["companyName", "Company Name", "text", true],
    ["industry", "Industry", "select", true, INDUSTRY],
    ["companyWebsite", "Company Website", "url"],
    ["companyEmail", "Company Email", "email", true],
    ["companyPhone", "Company Phone", "tel", true],
    ["companyAddress", "Company Address", "textarea", true],
    ["companyCountry", "Country", "text", true],
    ["companyState", "State", "text", true],
    ["companyCity", "City", "text", true],
    ["companyPin", "Pincode", "text", true],
    ["companyLogo", "Company Logo", "logo"],
  ] },
  { title: "Business Details", fields: [
    ["businessType", "Business Type", "select", true, TYPES],
    ["companyCategory", "Company Category", "select", true, CATEGORY],
    ["yearOfEstablishment", "Year of Establishment", "number", true],
    ["gstin", "GST Number", "text"],
    ["businessDescription", "Business Description", "textarea", true],
    ["keyProductsServices", "Key Products / Services", "tags", true],
  ] },
  { title: "Contact Information", fields: [
    ["primaryContactName", "Primary Contact Name", "text", true],
    ["designation", "Designation", "text", true],
    ["contactEmail", "Contact Email", "email", true],
    ["contactPhone", "Contact Phone", "tel", true],
    ["alternatePhone", "Alternate Phone", "tel"],
    ["contactCountry", "Country", "text", true],
    ["contactState", "State", "text", true],
    ["contactCity", "City", "text", true],
    ["contactPincode", "Pincode", "text", true],
  ] },
];

export const EMPTY = Object.fromEntries(
  SECTIONS.flatMap((s) => s.fields).map(([k, , type]) => [k, type === "tags" ? [] : ""])
);
