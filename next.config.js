/** @type {import('next').NextConfig} */

const path = require('path')
const [owner, repo] = (process.env.GITHUB_REPOSITORY || '').toLowerCase().split('/')
const isProjectSite = repo && repo !== `${owner}.github.io`

const nextConfig = {
  reactStrictMode: true,
  basePath: process.env.NODE_ENV === 'production' && isProjectSite ? `/${repo}` : '',
  images: {
    unoptimized: true
  },
  webpack: (config) => {
    config.resolve.alias['@@'] = path.resolve(__dirname, './components')
    return config
  }
}

module.exports = nextConfig
