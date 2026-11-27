const T={
about:['About Us','M.A.N 3D SHOPPING STORE is a Pakistan-based online store that lets you view products in interactive 3D before you buy.'],
contact:['Contact','Reach us on WhatsApp using the green button, or email us. Edit the number and email in src/App.jsx and src/pages/Info.jsx.'],
privacy:['Privacy Policy','We collect only the details needed to deliver your order (name, phone, address, optional email). We never collect card or bank details. Data is stored in our Supabase database and is not sold to third parties. Replace this text with your own reviewed policy.'],
terms:['Terms and Conditions','Orders are confirmed by phone/WhatsApp. Payment is Cash on Delivery. Prices are in PKR and may change. Replace this text with your own reviewed terms.'],
returns:['Return and Refund Policy','Report damaged or wrong items within 7 days of delivery. Items must be unused and in original packaging. Replace this text with your own policy.']}
export default function Info({k}){const [t,b]=T[k];document.title=t+' | M.A.N 3D SHOPPING STORE';return <section className="page narrow"><h1>{t}</h1><p>{b}</p></section>}
