/** @type {import('next').NextConfig} */
const nextConfig = {
    env: {
        NEXT_PUBLIC_DEPLOY_BRANCH:
            process.env.WORKERS_CI_BRANCH ??
            process.env.NEXT_PUBLIC_DEPLOY_BRANCH ??
            'main',
    },
};

export default nextConfig;
