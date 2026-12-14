import { NavLink } from "react-router-dom";
import { useTheme } from "../context/ThemeContext";

function Header() {
    const {theme, toggleTheme}=useTheme()
    return (
        <header className="header">
            <h1>BELKA🐿️</h1>
            <nav className="header-nav">
                <NavLink to="/" end>Главная</NavLink>
                <NavLink to="/currency">Курс валют</NavLink>
                <NavLink to="/weather">Погода</NavLink>
                <NavLink to="/profile">Профиль</NavLink>
                <NavLink to="/settings">Настройки</NavLink>
                <NavLink to="/about">О нас</NavLink>
                <button onClick={toggleTheme}>{theme=== "light" ? "dark":"light"}</button>
            </nav>
        </header>
    )
}

export default Header;