// Offline only. Ray distances in metres. Two-sided triangle intersections
// also account for the thin sheet-metal soffits of the entrance.
__device__ float3 sub(float3 a, float3 b){
    return make_float3(a.x-b.x,a.y-b.y,a.z-b.z);
}
__device__ float3 addScaled(float3 a, float3 b, float k){
    return make_float3(a.x+k*b.x,a.y+k*b.y,a.z+k*b.z);
}
__device__ float dot(float3 a, float3 b){
    return a.x*b.x+a.y*b.y+a.z*b.z;
}
__device__ float3 cross(float3 a, float3 b){
    return make_float3(a.y*b.z-a.z*b.y,a.z*b.x-a.x*b.z,a.x*b.y-a.y*b.x);
}
__device__ bool overlaps(float3 p, float3 inv, const float3* bounds, float far){
    float near=0.f;
    #define AXIS(c) { \
        float a=(bounds[0].c-p.c)*inv.c, b=(bounds[1].c-p.c)*inv.c; \
        near=fmaxf(near,fminf(a,b)); far=fminf(far,fmaxf(a,b)); \
    }
    AXIS(x) AXIS(y) AXIS(z)
    #undef AXIS
    return near<=far;
}

__device__ float trace(float3 p, float3 d, const float3* bounds, const float3* faces, int leaves){
    const float3 inv=make_float3(1.f/d.x,1.f/d.y,1.f/d.z);
    float best=12.f;
    // A complete binary tree in heap order. To skip a subtree, climb
    // through right children and then visit the next right sibling.
    int node=1;
    while(node){
        if(overlaps(p,inv,bounds+2*node,best)){
            if(node<leaves){node*=2;continue;}
            const float3* tri=faces+24*(node-leaves);
            for(int j=0;j<8;j++,tri+=3){
                float3 q=cross(d,tri[2]);
                float det=dot(tri[1],q);
                if(fabsf(det)<1.e-10f)continue;
                float3 s=sub(p,tri[0]);
                float u=dot(s,q)/det;
                if(u<0.f||u>1.f)continue;
                float3 r=cross(s,tri[1]);
                float v=dot(d,r)/det;
                if(v<0.f||u+v>1.f)continue;
                float t=dot(tri[2],r)/det;
                if(t>.001f&&t<best)best=t;
            }
        }
        while(node&1)node>>=1;
        if(node)node++;
    }
    return best;
}

extern "C" __global__ void visibility(
    const float3* points, const float3* normals, const float3* bounds, const float3* faces,
    int leaves, int count, int samples, unsigned char* result){
    int i=blockIdx.x*blockDim.x+threadIdx.x;
    if(i>=count)return;
    float3 n=normals[i];
    if(dot(n,n)<.5f){result[i]=255;return;}
    float3 p=addScaled(points[i],n,.006f);
    float3 u=cross(n,fabsf(n.y)<.95f?make_float3(0,1,0):make_float3(1,0,0));
    u=addScaled(make_float3(0,0,0),u,rsqrtf(dot(u,u)));
    float3 v=cross(n,u);
    // Cosine-weighted Hammersley points, with the same sequence on seams.
    float sum=0.f;
    for(unsigned int j=0;j<samples;j++){
        float a=(j+.5f)/samples;
        float phi=6.28318531f*(__brev(j)*2.32830643654e-10f+.017f);
        float3 d=addScaled(make_float3(0,0,0),n,sqrtf(1.f-a));
        d=addScaled(d,u,sqrtf(a)*cosf(phi));
        d=addScaled(d,v,sqrtf(a)*sinf(phi));
        float t=trace(p,d,bounds,faces,leaves);
        if(t<12.f)sum+=.56f*expf(-t/1.38f)+.44f*expf(-t/5.25f);
    }
    result[i]=(unsigned char)(255.f*(1.f-sum/samples)+.5f);
}
