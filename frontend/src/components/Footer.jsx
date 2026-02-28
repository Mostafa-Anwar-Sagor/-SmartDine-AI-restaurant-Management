import { Link } from 'react-router-dom';
import { FiInstagram, FiTwitter, FiFacebook, FiYoutube } from 'react-icons/fi';

export default function Footer() {
    return (
        <footer className="footer" id="footer">
            <div className="container">
                <div className="footer-grid">
                    <div>
                        <div className="footer-brand">
                            🍽️ Smart<span className="accent">Dine</span> AI
                        </div>
                        <p className="footer-about">
                            Experience the future of dining with AI-powered recommendations,
                            seamless ordering, and personalized service. Where technology
                            meets culinary excellence.
                        </p>
                        <div className="footer-social">
                            <a href="#" aria-label="Instagram"><FiInstagram /></a>
                            <a href="#" aria-label="Twitter"><FiTwitter /></a>
                            <a href="#" aria-label="Facebook"><FiFacebook /></a>
                            <a href="#" aria-label="YouTube"><FiYoutube /></a>
                        </div>
                    </div>

                    <div className="footer-col">
                        <h4>Quick Links</h4>
                        <Link to="/">Home</Link>
                        <Link to="/menu">Our Menu</Link>
                        <Link to="/reservations">Reservations</Link>
                        <Link to="/order-tracking">Track Order</Link>
                        <Link to="/about">About Us</Link>
                        <Link to="/contact">Contact</Link>
                    </div>

                    <div className="footer-col">
                        <h4>Categories</h4>
                        <Link to="/menu?category=appetizers">Appetizers</Link>
                        <Link to="/menu?category=main-course">Main Course</Link>
                        <Link to="/menu?category=seafood">Seafood</Link>
                        <Link to="/menu?category=desserts">Desserts</Link>
                        <Link to="/menu?category=beverages">Beverages</Link>
                    </div>

                    <div className="footer-col">
                        <h4>Contact</h4>
                        <a href="tel:+15551234567">📞 +1 (555) 123-4567</a>
                        <a href="mailto:hello@smartdine-ai.com">📧 hello@smartdine-ai.com</a>
                        <a href="#">📍 123 Culinary Avenue</a>
                        <a href="#">🕐 Mon-Sun: 10AM - 11PM</a>
                    </div>
                </div>

                <div className="footer-bottom">
                    <p>© {new Date().getFullYear()} SmartDine AI. All rights reserved. Built with ❤️ and 🤖 AI</p>
                </div>
            </div>
        </footer>
    );
}
