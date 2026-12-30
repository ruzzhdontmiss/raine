export default function SnowLedge({ variant = "tabs" }) {
    // Three-part vector snowcap: fixed-aspect curved shoulders + stretchable center drift
    // so rounded pill corners never distort regardless of pill width or search focus growth.
    return (
        <span className={`snow-ledge snow-ledge-${variant}`} aria-hidden="true">
            <svg
                className="snow-ledge-left"
                viewBox="0 0 28 22"
                fill="none"
                xmlns="http://www.w3.org/2000/svg"
            >
                <path
                    d="M1.5 18.5C2.2 12.2 6.8 6.4 14.5 4.2C19.2 2.9 23.6 3 28 3.2V10.5C21.5 10.2 15.8 10.5 10.5 12.2C6.2 13.6 3.6 16.5 1.5 18.5Z"
                    fill="#CFE4F3"
                />
                <path
                    d="M1.2 17.6C1.6 11.4 6.2 5.4 13.8 2.9C17.8 1.6 21.5 1.1 24.8 2.2C26.1 2.6 27.1 2.8 28 2.8V8.8C22 8.6 16.2 9 11.2 10.8C6.8 12.4 3.4 15.1 1.2 17.6Z"
                    fill="#FFFFFF"
                />
                <circle cx="5.5" cy="9.5" r="1.4" fill="#FFFFFF" />
                <circle cx="15" cy="3.1" r="1.8" fill="#FFFFFF" />
            </svg>

            <svg
                className="snow-ledge-center"
                viewBox="0 0 200 14"
                preserveAspectRatio="none"
                fill="none"
                xmlns="http://www.w3.org/2000/svg"
            >
                <path
                    d="M0 3.2C18 1.4 32 5.4 52 4.6C74 3.7 88 1.1 112 2.5C134 3.8 152 5.6 174 3.3C184 2.2 193 2.6 200 3.2V10.5C174 9.9 144 10.8 112 10.2C78 9.6 38 10.7 0 10.5V3.2Z"
                    fill="#CFE4F3"
                />
                <path
                    d="M0 2.8C16 1.2 31 4.6 52 3.8C75 2.9 89 0.7 112 1.9C135 3.1 153 4.8 174 2.6C185 1.5 193 2.2 200 2.8V8.8C172 8.3 142 9.1 110 8.6C77 8.1 38 9.1 0 8.8V2.8Z"
                    fill="#FFFFFF"
                />
            </svg>

            <svg
                className="snow-ledge-right"
                viewBox="0 0 28 22"
                fill="none"
                xmlns="http://www.w3.org/2000/svg"
            >
                <path
                    d="M26.5 18.5C25.8 12.2 21.2 6.4 13.5 4.2C8.8 2.9 4.4 3 0 3.2V10.5C6.5 10.2 12.2 10.5 17.5 12.2C21.8 13.6 24.4 16.5 26.5 18.5Z"
                    fill="#CFE4F3"
                />
                <path
                    d="M26.8 17.6C26.4 11.4 21.8 5.4 14.2 2.9C10.2 1.6 6.5 1.1 3.2 2.2C1.9 2.6 0.9 2.8 0 2.8V8.8C6 8.6 11.8 9 16.8 10.8C21.2 12.4 24.6 15.1 26.8 17.6Z"
                    fill="#FFFFFF"
                />
                <circle cx="22.5" cy="9.5" r="1.4" fill="#FFFFFF" />
                <circle cx="13" cy="3.1" r="1.8" fill="#FFFFFF" />
            </svg>
        </span>
    );
}
