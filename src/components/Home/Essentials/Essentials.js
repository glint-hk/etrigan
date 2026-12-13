import { faArrowUpRightFromSquare, faPhone } from '@fortawesome/free-solid-svg-icons';
import './Essentials.scss';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';

const essentialContacts = [
    { name: "PGP Office", phone: "522-6696752", tel: "+915226696752", category: "Essentials" },
    { name: "SA Office", phone: "522-6696749", tel: "+915226696749", category: "Essentials" },
    { name: "Alumni Office", phone: "522-6696745", tel: "+915226696745", category: "Essentials" },
    { name: "Sachin Sir (SA Office)", phone: "7753051147", tel: "+917753051147", category: "Essentials" },
    { name: "Yogesh Sir (SA Office)", phone: "9113480269", tel: "+919113480269", category: "Essentials" },
    { name: "Network Helpdesk", phone: "522-6696954", tel: "+915226696954", category: "Essentials" },
    // { name: "PGP Office", phone: "522-6696752/53/55", tel: "+915226696752", category: "Essentials" },
    // { name: "Computer Centre", phone: "522-6696951/57", tel: "+915226696951", category: "Essentials" },
    { name: "Night Mess", phone: "7458804166", tel: "+917458804166", category: "Essentials" },
    { name: "Health Center", phone: "522-6696993", tel: "+915226696993",  category: "Essentials" },
    { name: "Doctor", phone: "9161073268", tel: "+919161073268", category: "Essentials" },
    { name: "Ambulance", phone: "9451006371", tel: "+919451006371", category: "Essentials" },
    { name: "Krishna Pharma", phone: "8318145267", tel: "+918318145267", category: "Essentials" },

    // { name: "Gossip-N-Bites", phone: "7019759874", tel: "+917019759874", category: "Essentials" },
    // { name: "HellMark", phone: "9023634223", tel: "+919023634223", category: "Essentials" },
    // { name: "Emergency Alert", phone: "6749/6767", tel: "6749", category: "Essentials" },
    // { name: "Nusrat (Cabs)", phone: "9956241287", tel: "+919956241287", category: "Essentials" },
    // { name: "Pandit Ji (Auto)", phone: "9839172505", tel: "+919839172505", category: "Essentials" },
    // { name: "Munna Medical", phone: "9454129399", tel: "+917458804166", category: "Essentials" },
    // { name: "Coffee Connect", phone: "8009482814", tel: "+917458804166", category: "Essentials" },
    // { name: "Bhukkad", phone: "9717916319", tel: "+919717916319", category: "Essentials" },
    // { name: "Head 2 Toe", phone: "8140650161", tel: "+918140650161", category: "Essentials" },
    // { name: "Click 'n' Pick", phone: "9003238128", tel: "+919003238128", category: "Essentials" }
];
  

const Essentials = () => {
  return (
    <div className="essentials-container">
      <h3><span><FontAwesomeIcon icon={faPhone} /></span>Essentials</h3>
      <div className="grid-container">
        {essentialContacts.map((contact, index) => (
          <div className="grid-item" key={index}>
            <div className="item-name">{contact.name}</div>
            <div className="item-phone">
              <a href={`tel:${contact.tel}`}>{contact.phone}</a>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default Essentials;
