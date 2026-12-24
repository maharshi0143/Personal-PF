export default function Footer({ profile }) {
  const year = new Date().getFullYear();
  return (
    <footer className="footer">
      <div className="footer-inner">
        <div className="footer-copy">
          &copy; {year} <span>{profile?.name || "Maharshi Denuvakonda"}</span>. Built with intent.
        </div>
        <div className="footer-right">
          <a href={profile?.github_url} target="_blank" rel="noreferrer">GitHub</a>
          <a href={profile?.linkedin_url} target="_blank" rel="noreferrer">LinkedIn</a>
          <span>OBSIDIAN / LIME</span>
        </div>
      </div>
    </footer>
  );
}
