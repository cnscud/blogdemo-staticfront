package com.cnscud.blog.mapper;

import com.baomidou.mybatisplus.core.mapper.BaseMapper;
import com.cnscud.blog.model.entity.SiteConfig;
import org.apache.ibatis.annotations.Param;
import org.apache.ibatis.annotations.Update;

public interface SiteConfigMapper extends BaseMapper<SiteConfig> {
    @Update("update site_config set site_visit_count = site_visit_count + 1 where id = #{id}")
    int incrementSiteVisitCount(@Param("id") Long id);
}
