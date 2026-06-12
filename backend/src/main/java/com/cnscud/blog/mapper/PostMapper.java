package com.cnscud.blog.mapper;

import com.baomidou.mybatisplus.core.mapper.BaseMapper;
import com.cnscud.blog.model.entity.Post;
import org.apache.ibatis.annotations.Param;
import org.apache.ibatis.annotations.Update;

public interface PostMapper extends BaseMapper<Post> {
    @Update("update post set view_count = view_count + 1 where id = #{id}")
    int incrementViewCount(@Param("id") Long id);
}
