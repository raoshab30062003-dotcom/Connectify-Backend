import {
    Home,
    Search,
    PlusSquare,
    Bell,
    User,
} from "lucide-react";

function MobileBottomNav() {

    return (
        <nav className="lg:hidden fixed bottom-0 left-0 right-0 z-40 bg-slate-950/95 backdrop-blur border-t border-slate-800">

            <div className="flex items-center justify-around px-3 py-3">

                <MobileNavItem
                    icon={Home}
                    active
                />

                <MobileNavItem
                    icon={Search}
                />

                <MobileNavItem
                    icon={PlusSquare}
                />

                <MobileNavItem
                    icon={Bell}
                />

                <MobileNavItem
                    icon={User}
                />

            </div>

        </nav>
    );
}

function MobileNavItem({ icon: Icon, active = false }) {

    return (
        <button
            className={`p-2.5 rounded-xl transition ${
                active
                    ? "text-indigo-400"
                    : "text-slate-500 hover:text-white"
            }`}
        >
            <Icon size={22} />
        </button>
    );
}

export default MobileBottomNav;