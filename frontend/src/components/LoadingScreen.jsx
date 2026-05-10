import 'ldrs/hatch'
import "./LoadingScreen.css"

function LoadingScreen({status="connecting", attempt=0, onRetry}){
    const message=status==="reconnecting"
        ? `Reconnecting to game server${attempt > 0 ? `, attempt ${attempt}` : ""}...`
        : "Connecting to game server...";

    return (
        <div className="loadingBackground" aria-live="polite" aria-busy="true">
            <div className="loadingContent">
                <l-hatch size="60" color="#f6c453"></l-hatch>
                <h1>Muushig</h1>
                <p>{message}</p>
                {attempt >= 2 && (
                    <button type="button" className="retryConnectionButton" onClick={onRetry}>
                        Retry now
                    </button>
                )}
            </div>
        </div>
    )
}

export default LoadingScreen
