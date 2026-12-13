import { motion } from 'framer-motion';
import './Footer.scss';

export default function Footer() {

    const footerVariants = {
        hidden: { opacity: 0 },
        visible: { opacity: 1, transition: { duration: 0.5 } }
    };

    return (
        <motion.div className='footer' variants={footerVariants} initial="hidden" animate="visible">
            <div className="logo-section">
                <a href="https://teamsynapse.app/">
                    <img src="/etrigan/images/logo.png" alt="Team Synapse Logo" />
                </a>
            </div>

            <div className="container">
                <div className="team-section">
                    {/* Team 39 */}
                    <div className="team-row">
                        <img src="/etrigan/images/41-min.png" alt="Team SynapsE 39" />
                        <div className="team-members">
                            
                            <a target="_blank" href="https://in.linkedin.com/in/athul-krishna-753940182">Athul</a><span> | </span>
                            <a target="_blank" href="https://in.linkedin.com/in/binayak-das-5106881ba">Binayak</a><span> | </span>
                            <a target="_blank" href="https://in.linkedin.com/in/dakshkaushik">Daksh</a><span> | </span>
                            <a target="_blank" href="https://www.linkedin.com/in/mithun-sivam/">Mithun</a><span> | </span>
                            <a target="_blank" href="https://in.linkedin.com/in/raj-kabir-531ab9259">Raj</a><span> | </span>
                            <a target="_blank" href="https://in.linkedin.com/in/bala-venkata-sabarinadh-golla-770b001a1">Sabarinadh</a><span> | </span>
                            <a target="_blank" href="https://in.linkedin.com/in/sarupya-polasi-558747199">Sarupya</a><span> | </span>
                            <a target="_blank" href="https://in.linkedin.com/in/snigdha-sneh-swaroop">Snigdha</a><span> | </span>
                            <a target="_blank" href="https://in.linkedin.com/in/trishani-sarkar-b089381b4">Trishani</a> <span> | </span>
                            <a target="_blank" href="https://in.linkedin.com/in/yashvikhant03">Yashvi </a>
                            <br/>
                            <a target="_blank" href="http://www.linkedin.com/in/hazel-mary-0146781b3">Hazel</a><span> | </span>
                            <a target="_blank" href="https://www.linkedin.com/in/ashwinkn47/">Ashwin</a><span> | </span>
                            <a target="_blank" href="https://www.linkedin.com/in/ayush-barya/">Ayush</a><span> | </span>
                            <a target="_blank" href="https://www.linkedin.com/in/hemanthkhs/">Hemanth</a><span> | </span>
                            <a target="_blank" href="https://www.linkedin.com/in/glint-hk/">Hrishikesh</a><span> | </span>
                            <a target="_blank" href="https://www.linkedin.com/in/madhugogul-paramanantham">Madhu</a><span> | </span>
                            <a target="_blank" href="https://www.linkedin.com/in/pgandhi03">Prachi</a><span> | </span>
                            <a target="_blank" href="https://www.linkedin.com/in/rama-krishna-dokina-3184471a0/">Rama</a><span> | </span>
                            <a target="_blank" href="https://www.linkedin.com/in/sanskar-makhija/">Sanskar</a> <span> | </span>
                            <a target="_blank" href="https://www.linkedin.com/in/tosshaan">Tosshaan</a>
                        </div>
                    </div>
                    {/* Team 38
                    <div className="team-row">
                        <img src="/etrigan/images/38-min.png" alt="Team SynapsE 38" />
                        <div className="team-members">
                            <a href="https://www.linkedin.com/in/aadhar-gupta-12a801161/">Aadhar</a><span> | </span>
                            <a href="https://www.linkedin.com/in/akhil-powar/">Akhil</a><span> | </span>
                            <a href="https://www.linkedin.com/in/akshara-v/">Akshara</a><span> | </span>
                            <a href="https://www.linkedin.com/in/amritha-rajeev-263562147/">Amritha</a><span> | </span>
                            <a href="https://www.linkedin.com/in/harshit-shetty-649b14a0/">Harshit</a><span> | </span>
                            <a href="https://www.linkedin.com/in/sohini-mondal-b50344114/">Sohini</a><span> | </span>
                            <a href="https://www.linkedin.com/in/sabyasachi-dash-bb3080104/">Sabyasachi</a><span> | </span>
                            <a href="https://www.linkedin.com/in/gantasrujana/">Srujana</a><span> | </span>
                            <a href="https://www.linkedin.com/in/vivekrnarayanan/">Vivek</a>
                        </div>
                    </div> */}
                </div>
            </div>
            <div className="links-container">
                <div className="links">
                    <a href="https://teamsynapse.app/etrigan/"><b>Etrigan</b></a> <span> | </span>
                    <a href="http://192.168.1.29/diagon_alley"><b>Diagon Alley</b></a> <span> | </span>
                    <a href="https://teamsynapse.app/calvin"><b>Calvin</b></a> <span> | </span>
                    <a href="http://192.168.1.29/hodor"><b>Hodor</b></a> <span> | </span>
                    <a href="https://teamsynapse.app/aghanim/"><b>Aghanim</b></a>
                    <span> | </span>
                    <a href="https://teamsynapse.app/dumbledore/"><b>Dumbledore</b></a>
                    <span> | </span>
                    <a href="http://192.168.1.29/student_exchange/"><b>Stex</b></a>
                </div>
                <div className="social">
                    <a href="https://www.linkedin.com/company/team-synapse-iim-lucknow/"><img width="20" height="20" src="https://store-images.s-microsoft.com/image/apps.31120.9007199266245564.44dc7699-748d-4c34-ba5e-d04eb48f7960.bc4172bd-63f0-455a-9acd-5457f44e4473" alt="linkedin" /></a>
                    <a href="https://www.instagram.com/teamsynapse_iiml/"><img width="20" height="20" src="https://upload.wikimedia.org/wikipedia/commons/thumb/e/e7/Instagram_logo_2016.svg/2048px-Instagram_logo_2016.svg.png" alt="instagram-new--v1" /></a>
                </div>
            </div>
        </motion.div>
    );
};
